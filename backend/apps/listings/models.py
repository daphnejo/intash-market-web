from django.db import models, transaction
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from apps.audit.services import log_action
from apps.catalog.models import Product
from apps.sellers.models import Seller


class SellerListingStatus(models.TextChoices):
    DRAFT = 'draft', _('Draft')
    PENDING_REVIEW = 'pending_review', _('Pending review')
    APPROVED = 'approved', _('Approved')
    REJECTED = 'rejected', _('Rejected')
    SUSPENDED = 'suspended', _('Suspended')


class SellerListing(models.Model):
    """A seller's offer to sell a catalog Product: their price and the
    moderation status that gates whether it's visible to buyers. The same
    Product can have one SellerListing per Seller (one row each); per-variant
    pricing still comes from ProductVariant.price_delta_usd on top of
    `price_usd` here, and stock lives in apps.inventory."""

    seller = models.ForeignKey(Seller, on_delete=models.CASCADE, related_name='listings')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='listings')
    listing_sku = models.CharField(
        max_length=64,
        blank=True,
        help_text=_("Seller's own reference code for this listing, if any."),
    )
    price_usd = models.DecimalField(max_digits=10, decimal_places=2)
    compare_at_price_usd = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True,
        help_text=_('Optional strikethrough "was" price.'),
    )
    status = models.CharField(
        max_length=20, choices=SellerListingStatus.choices, default=SellerListingStatus.DRAFT
    )
    is_active = models.BooleanField(
        default=True,
        help_text=_('Seller-controlled pause, independent of moderation status.'),
    )
    reviewed_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_listings',
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['seller', 'product'], name='unique_listing_per_seller_product'
            ),
            models.CheckConstraint(
                condition=models.Q(price_usd__gte=0), name='listing_price_non_negative'
            ),
        ]

    def __str__(self):
        return f'{self.seller.name} / {self.product.sku} ({self.status})'

    def submit_for_review(self):
        """DRAFT or REJECTED -> PENDING_REVIEW (sellers can fix and resubmit)."""
        if self.status not in (SellerListingStatus.DRAFT, SellerListingStatus.REJECTED):
            raise ValueError(
                f'Cannot submit a listing for review from status "{self.status}".'
            )
        self.status = SellerListingStatus.PENDING_REVIEW
        self.rejection_reason = ''
        self.save(update_fields=['status', 'rejection_reason', 'updated_at'])

    @transaction.atomic
    def approve(self, reviewed_by):
        """PENDING_REVIEW -> APPROVED."""
        if self.status != SellerListingStatus.PENDING_REVIEW:
            raise ValueError('Only a listing pending review can be approved.')
        self.status = SellerListingStatus.APPROVED
        self.reviewed_by = reviewed_by
        self.reviewed_at = timezone.now()
        self.rejection_reason = ''
        self.save(
            update_fields=['status', 'reviewed_by', 'reviewed_at', 'rejection_reason', 'updated_at']
        )
        log_action(
            actor=reviewed_by, action='seller_listing.approve', instance=self,
            changes={'status': ['pending_review', 'approved']},
        )

    @transaction.atomic
    def reject(self, reviewed_by, reason=''):
        """PENDING_REVIEW -> REJECTED."""
        if self.status != SellerListingStatus.PENDING_REVIEW:
            raise ValueError('Only a listing pending review can be rejected.')
        self.status = SellerListingStatus.REJECTED
        self.reviewed_by = reviewed_by
        self.reviewed_at = timezone.now()
        self.rejection_reason = reason
        self.save(
            update_fields=['status', 'reviewed_by', 'reviewed_at', 'rejection_reason', 'updated_at']
        )
        log_action(
            actor=reviewed_by, action='seller_listing.reject', instance=self,
            changes={'status': ['pending_review', 'rejected']}, note=reason,
        )

    @transaction.atomic
    def suspend(self, reviewed_by, reason=''):
        """APPROVED -> SUSPENDED (platform-initiated pull, e.g. a policy violation)."""
        if self.status != SellerListingStatus.APPROVED:
            raise ValueError('Only an approved listing can be suspended.')
        self.status = SellerListingStatus.SUSPENDED
        self.reviewed_by = reviewed_by
        self.reviewed_at = timezone.now()
        self.rejection_reason = reason
        self.save(
            update_fields=['status', 'reviewed_by', 'reviewed_at', 'rejection_reason', 'updated_at']
        )
        log_action(
            actor=reviewed_by, action='seller_listing.suspend', instance=self,
            changes={'status': ['approved', 'suspended']}, note=reason,
        )

    @transaction.atomic
    def reinstate(self, reviewed_by):
        """SUSPENDED -> APPROVED."""
        if self.status != SellerListingStatus.SUSPENDED:
            raise ValueError('Only a suspended listing can be reinstated.')
        self.status = SellerListingStatus.APPROVED
        self.reviewed_by = reviewed_by
        self.reviewed_at = timezone.now()
        self.rejection_reason = ''
        self.save(
            update_fields=['status', 'reviewed_by', 'reviewed_at', 'rejection_reason', 'updated_at']
        )
        log_action(
            actor=reviewed_by, action='seller_listing.reinstate', instance=self,
            changes={'status': ['suspended', 'approved']},
        )

    @property
    def is_visible_to_buyers(self):
        return self.status == SellerListingStatus.APPROVED and self.is_active

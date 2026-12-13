from django.db import models
from django.utils.translation import gettext_lazy as _

from apps.catalog.models import ProductVariant
from apps.listings.models import SellerListing
from apps.sellers.models import Seller


class Warehouse(models.Model):
    """A physical or virtual stock location owned by a seller (the
    platform seller gets one too, for first-party stock)."""

    seller = models.ForeignKey(Seller, on_delete=models.CASCADE, related_name='warehouses')
    name = models.CharField(max_length=150)
    code = models.SlugField(max_length=40, unique=True)
    address = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.code})'


class Stock(models.Model):
    """On-hand / reserved counts for one SellerListing (optionally scoped
    to a ProductVariant) at one Warehouse. `quantity_available` is the
    derived number actually sellable right now. All mutation goes through
    apps.inventory.services, which locks the row with select_for_update
    before changing it — never edit quantity_on_hand/quantity_reserved
    directly outside that module."""

    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name='stock_entries')
    listing = models.ForeignKey(SellerListing, on_delete=models.CASCADE, related_name='stock_entries')
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='stock_entries',
        help_text=_('Null for a listing with no variants.'),
    )
    quantity_on_hand = models.PositiveIntegerField(default=0)
    quantity_reserved = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'stock'
        constraints = [
            # Two constraints because NULL != NULL in a plain unique
            # constraint — this still blocks duplicate rows in both cases.
            models.UniqueConstraint(
                fields=['warehouse', 'listing', 'variant'],
                condition=models.Q(variant__isnull=False),
                name='unique_stock_with_variant',
            ),
            models.UniqueConstraint(
                fields=['warehouse', 'listing'],
                condition=models.Q(variant__isnull=True),
                name='unique_stock_without_variant',
            ),
            models.CheckConstraint(
                condition=models.Q(quantity_reserved__lte=models.F('quantity_on_hand')),
                name='reserved_not_more_than_on_hand',
            ),
        ]

    def __str__(self):
        variant_part = f' / {self.variant.name_en}' if self.variant_id else ''
        return f'{self.listing.product.sku}{variant_part} @ {self.warehouse.code}'

    @property
    def quantity_available(self):
        return self.quantity_on_hand - self.quantity_reserved


class StockMovementType(models.TextChoices):
    RECEIVE = 'receive', _('Receive')
    RESERVE = 'reserve', _('Reserve')
    RELEASE = 'release', _('Release')
    FULFILL = 'fulfill', _('Fulfill')
    ADJUSTMENT = 'adjustment', _('Adjustment')


class StockMovement(models.Model):
    """Append-only ledger row for one change to a Stock row. Written only
    by apps.inventory.services, inside the same locked transaction that
    updates the Stock row, so quantity_*_after is always a true snapshot."""

    stock = models.ForeignKey(Stock, on_delete=models.CASCADE, related_name='movements')
    movement_type = models.CharField(max_length=20, choices=StockMovementType.choices)
    quantity_delta = models.IntegerField(
        help_text=_('Signed change applied by this movement (on_hand for '
                    'receive/adjustment, reserved for reserve/release, both for fulfill).')
    )
    quantity_on_hand_after = models.PositiveIntegerField()
    quantity_reserved_after = models.PositiveIntegerField()
    reference = models.CharField(
        max_length=120, blank=True,
        help_text=_('Free-text context, e.g. "order:1234" — no Orders app yet in this phase.'),
    )
    note = models.TextField(blank=True)
    created_by = models.ForeignKey(
        'users.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='+'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.movement_type} {self.quantity_delta:+d} on stock #{self.stock_id}'

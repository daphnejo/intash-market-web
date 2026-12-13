from django.conf import settings
from django.contrib.auth.models import Group
from django.db import models, transaction
from django.utils import timezone

from apps.audit.services import log_action
from django.utils.text import slugify
from django.utils.translation import gettext_lazy as _


class Seller(models.Model):
    """A selling entity on the marketplace — either a third-party seller
    or the single built-in first-party seller (`is_platform=True`)."""

    name = models.CharField(_('business name'), max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    description = models.TextField(_('description'), blank=True)
    contact_email = models.EmailField(_('contact email'))
    contact_phone = models.CharField(_('contact phone'), max_length=20)
    is_platform = models.BooleanField(
        _('is platform seller'),
        default=False,
        help_text=_(
            'True for the single built-in first-party seller (INT Market itself).'
        ),
    )
    is_active = models.BooleanField(_('active'), default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    members = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        through='SellerMember',
        related_name='sellers',
        blank=True,
    )

    class Meta:
        ordering = ['name']
        constraints = [
            models.UniqueConstraint(
                fields=['is_platform'],
                condition=models.Q(is_platform=True),
                name='unique_platform_seller',
            ),
        ]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name) or 'seller'
            slug = base_slug
            i = 1
            while Seller.objects.exclude(pk=self.pk).filter(slug=slug).exists():
                i += 1
                slug = f'{base_slug}-{i}'
            self.slug = slug
        super().save(*args, **kwargs)


class SellerMemberRole(models.TextChoices):
    OWNER = 'owner', _('Owner')
    MANAGER = 'manager', _('Manager')
    STAFF = 'staff', _('Staff')


class SellerMember(models.Model):
    """Membership of a user in a seller org, with a role used by callers
    (and, eventually, object-level checks) to gate seller-dashboard actions."""

    seller = models.ForeignKey(Seller, on_delete=models.CASCADE, related_name='memberships')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='seller_memberships'
    )
    role = models.CharField(
        max_length=20, choices=SellerMemberRole.choices, default=SellerMemberRole.STAFF
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['seller', 'user'], name='unique_seller_member'),
        ]
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user} @ {self.seller} ({self.role})'


class SellerApplicationStatus(models.TextChoices):
    PENDING = 'pending', _('Pending')
    APPROVED = 'approved', _('Approved')
    REJECTED = 'rejected', _('Rejected')


class SellerApplication(models.Model):
    """A user's request to become a seller. Approving one creates the
    `Seller` and makes the applicant its owner via `SellerMember`."""

    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='seller_applications'
    )
    business_name = models.CharField(max_length=200)
    business_description = models.TextField(blank=True)
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=20)
    status = models.CharField(
        max_length=20,
        choices=SellerApplicationStatus.choices,
        default=SellerApplicationStatus.PENDING,
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='reviewed_seller_applications',
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    resulting_seller = models.OneToOneField(
        Seller, null=True, blank=True, on_delete=models.SET_NULL, related_name='application'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.business_name} ({self.status})'

    @transaction.atomic
    def approve(self, reviewed_by):
        """Create the Seller, make the applicant its owner, grant the
        `seller` RBAC group, and mark the application approved. Atomic
        against partial failure (e.g. a duplicate slug)."""
        if self.status != SellerApplicationStatus.PENDING:
            raise ValueError('Only pending applications can be approved.')

        seller = Seller.objects.create(
            name=self.business_name,
            description=self.business_description,
            contact_email=self.contact_email,
            contact_phone=self.contact_phone,
        )
        SellerMember.objects.create(
            seller=seller, user=self.applicant, role=SellerMemberRole.OWNER
        )

        seller_group, _created = Group.objects.get_or_create(name='seller')
        self.applicant.groups.add(seller_group)

        self.status = SellerApplicationStatus.APPROVED
        self.reviewed_by = reviewed_by
        self.reviewed_at = timezone.now()
        self.resulting_seller = seller
        self.save(update_fields=['status', 'reviewed_by', 'reviewed_at', 'resulting_seller'])

        log_action(
            actor=reviewed_by,
            action='seller_application.approve',
            instance=self,
            changes={'status': ['pending', 'approved']},
        )
        return seller

    def reject(self, reviewed_by, reason=''):
        if self.status != SellerApplicationStatus.PENDING:
            raise ValueError('Only pending applications can be rejected.')

        self.status = SellerApplicationStatus.REJECTED
        self.reviewed_by = reviewed_by
        self.reviewed_at = timezone.now()
        self.rejection_reason = reason
        self.save(update_fields=['status', 'reviewed_by', 'reviewed_at', 'rejection_reason'])

        log_action(
            actor=reviewed_by,
            action='seller_application.reject',
            instance=self,
            changes={'status': ['pending', 'rejected']},
            note=reason,
        )

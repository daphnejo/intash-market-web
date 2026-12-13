from django.db import models
from django.utils.translation import gettext_lazy as _

from apps.catalog.models import Category
from apps.sellers.models import Seller


class CommissionRule(models.Model):
    """What cut the platform takes on a sale. Resolution is by
    specificity (see apps.commissions.services.get_applicable_rule):
    seller+category > seller-only > category-only > global default
    (seller=None, category=None). At most one active rule may exist per
    specificity bucket — enforced by DB constraints for the three bucket
    types that have at least one non-null field, and in save() for the
    single global-default bucket (both null), which a UniqueConstraint
    can't express."""

    seller = models.ForeignKey(
        Seller, on_delete=models.CASCADE, null=True, blank=True, related_name='commission_rules'
    )
    category = models.ForeignKey(
        Category, on_delete=models.CASCADE, null=True, blank=True, related_name='commission_rules'
    )
    rate_percent = models.DecimalField(max_digits=5, decimal_places=2)
    flat_fee_usd = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['seller', 'category'],
                condition=models.Q(seller__isnull=False, category__isnull=False),
                name='unique_rule_seller_and_category',
            ),
            models.UniqueConstraint(
                fields=['seller'],
                condition=models.Q(seller__isnull=False, category__isnull=True),
                name='unique_rule_seller_only',
            ),
            models.UniqueConstraint(
                fields=['category'],
                condition=models.Q(category__isnull=False, seller__isnull=True),
                name='unique_rule_category_only',
            ),
            models.CheckConstraint(
                condition=models.Q(rate_percent__gte=0) & models.Q(rate_percent__lte=100),
                name='commission_rate_between_0_and_100',
            ),
            models.CheckConstraint(
                condition=models.Q(flat_fee_usd__gte=0), name='commission_flat_fee_non_negative'
            ),
        ]

    def __str__(self):
        scope = self.seller.name if self.seller_id else 'any seller'
        scope += f' / {self.category.name_en}' if self.category_id else ' / any category'
        return f'{scope}: {self.rate_percent}% + ${self.flat_fee_usd}'

    def save(self, *args, **kwargs):
        if self.seller_id is None and self.category_id is None:
            clash = CommissionRule.objects.filter(
                seller__isnull=True, category__isnull=True
            ).exclude(pk=self.pk)
            if clash.exists():
                raise ValueError(_('Only one global default commission rule may exist.'))
        super().save(*args, **kwargs)

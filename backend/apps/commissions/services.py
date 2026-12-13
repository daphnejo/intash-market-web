"""
Commission resolution and calculation. Keep all rounding here, in one
place, so every caller (orders, reports, payouts once those exist) gets
the same number for the same inputs.
"""

from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal

from .exceptions import CommissionRuleNotFoundError
from .models import CommissionRule


def get_applicable_rule(*, seller, category=None):
    """Most specific active rule for this (seller, category), in order:
    seller+category -> seller-only -> category-only -> global default.
    Returns None if nothing matches."""
    active = CommissionRule.objects.filter(is_active=True)

    if category is not None:
        rule = active.filter(seller=seller, category=category).first()
        if rule is not None:
            return rule

    rule = active.filter(seller=seller, category__isnull=True).first()
    if rule is not None:
        return rule

    if category is not None:
        rule = active.filter(seller__isnull=True, category=category).first()
        if rule is not None:
            return rule

    return active.filter(seller__isnull=True, category__isnull=True).first()


@dataclass(frozen=True)
class CommissionResult:
    rule: CommissionRule
    sale_amount_usd: Decimal
    commission_amount_usd: Decimal
    seller_payout_usd: Decimal


def _quantize(value):
    return Decimal(value).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


def calculate_commission(*, seller, category, sale_amount_usd):
    """Resolve the applicable rule and compute the platform's commission
    and the seller's payout for one sale. Raises
    CommissionRuleNotFoundError if no rule (including no global default)
    applies — callers should treat that as a configuration error, not
    silently charge 0%."""
    rule = get_applicable_rule(seller=seller, category=category)
    if rule is None:
        raise CommissionRuleNotFoundError(
            f'No commission rule applies for seller={seller!r} category={category!r}, '
            'and no global default rule is configured.'
        )

    sale_amount_usd = Decimal(sale_amount_usd)
    commission_amount_usd = _quantize(
        sale_amount_usd * rule.rate_percent / Decimal('100') + rule.flat_fee_usd
    )
    seller_payout_usd = _quantize(sale_amount_usd - commission_amount_usd)

    return CommissionResult(
        rule=rule,
        sale_amount_usd=sale_amount_usd,
        commission_amount_usd=commission_amount_usd,
        seller_payout_usd=seller_payout_usd,
    )

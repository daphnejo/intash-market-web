from decimal import Decimal

import pytest
from django.db import IntegrityError

from apps.catalog.factories import CategoryFactory
from apps.sellers.factories import SellerFactory

from .exceptions import CommissionRuleNotFoundError
from .factories import CommissionRuleFactory
from .models import CommissionRule
from .services import calculate_commission, get_applicable_rule

pytestmark = pytest.mark.django_db


class TestCommissionRuleConstraints:
    def test_rate_must_be_between_0_and_100(self):
        with pytest.raises(IntegrityError):
            CommissionRuleFactory(rate_percent='150.00')

    def test_flat_fee_cannot_be_negative(self):
        with pytest.raises(IntegrityError):
            CommissionRuleFactory(flat_fee_usd='-1.00')

    def test_only_one_rule_per_seller_only(self):
        seller = SellerFactory()
        CommissionRuleFactory(seller=seller, category=None)
        with pytest.raises(IntegrityError):
            CommissionRuleFactory(seller=seller, category=None)

    def test_only_one_rule_per_category_only(self):
        category = CategoryFactory()
        CommissionRuleFactory(seller=None, category=category)
        with pytest.raises(IntegrityError):
            CommissionRuleFactory(seller=None, category=category)

    def test_only_one_rule_per_seller_and_category(self):
        seller = SellerFactory()
        category = CategoryFactory()
        CommissionRuleFactory(seller=seller, category=category)
        with pytest.raises(IntegrityError):
            CommissionRuleFactory(seller=seller, category=category)

    def test_only_one_global_default_rule(self):
        CommissionRuleFactory(seller=None, category=None)
        with pytest.raises(ValueError):
            CommissionRuleFactory(seller=None, category=None)

    def test_different_sellers_can_each_have_a_seller_only_rule(self):
        CommissionRuleFactory(seller=SellerFactory(), category=None)
        CommissionRuleFactory(seller=SellerFactory(), category=None)


class TestCommissionRuleStr:
    def test_str_with_both_scopes(self):
        seller = SellerFactory(name='Acme')
        category = CategoryFactory(name_en='Phones')
        rule = CommissionRuleFactory(
            seller=seller, category=category, rate_percent='7.00', flat_fee_usd='0.50'
        )
        assert str(rule) == 'Acme / Phones: 7.00% + $0.50'

    def test_str_with_no_scope(self):
        rule = CommissionRuleFactory(seller=None, category=None, rate_percent='10.00')
        assert str(rule) == 'any seller / any category: 10.00% + $0.00'


class TestGetApplicableRule:
    def test_falls_back_to_global_default(self):
        global_rule = CommissionRuleFactory(seller=None, category=None, rate_percent='8.00')
        seller = SellerFactory()
        category = CategoryFactory()

        found = get_applicable_rule(seller=seller, category=category)
        assert found == global_rule

    def test_category_only_beats_global(self):
        CommissionRuleFactory(seller=None, category=None, rate_percent='8.00')
        category = CategoryFactory()
        category_rule = CommissionRuleFactory(seller=None, category=category, rate_percent='12.00')
        seller = SellerFactory()

        found = get_applicable_rule(seller=seller, category=category)
        assert found == category_rule

    def test_seller_only_beats_category_only(self):
        category = CategoryFactory()
        CommissionRuleFactory(seller=None, category=category, rate_percent='12.00')
        seller = SellerFactory()
        seller_rule = CommissionRuleFactory(seller=seller, category=None, rate_percent='5.00')

        found = get_applicable_rule(seller=seller, category=category)
        assert found == seller_rule

    def test_seller_and_category_is_most_specific(self):
        category = CategoryFactory()
        seller = SellerFactory()
        CommissionRuleFactory(seller=seller, category=None, rate_percent='5.00')
        CommissionRuleFactory(seller=None, category=category, rate_percent='12.00')
        specific_rule = CommissionRuleFactory(seller=seller, category=category, rate_percent='3.00')

        found = get_applicable_rule(seller=seller, category=category)
        assert found == specific_rule

    def test_inactive_rule_is_ignored(self):
        seller = SellerFactory()
        CommissionRuleFactory(seller=seller, category=None, rate_percent='5.00', is_active=False)
        global_rule = CommissionRuleFactory(seller=None, category=None, rate_percent='9.00')

        found = get_applicable_rule(seller=seller, category=CategoryFactory())
        assert found == global_rule

    def test_returns_none_when_nothing_configured(self):
        found = get_applicable_rule(seller=SellerFactory(), category=CategoryFactory())
        assert found is None


class TestCalculateCommission:
    def test_percent_only(self):
        seller = SellerFactory()
        CommissionRuleFactory(seller=seller, category=None, rate_percent='10.00', flat_fee_usd='0.00')

        result = calculate_commission(seller=seller, category=None, sale_amount_usd='100.00')

        assert result.commission_amount_usd == Decimal('10.00')
        assert result.seller_payout_usd == Decimal('90.00')

    def test_percent_plus_flat_fee(self):
        seller = SellerFactory()
        CommissionRuleFactory(seller=seller, category=None, rate_percent='5.00', flat_fee_usd='1.50')

        result = calculate_commission(seller=seller, category=None, sale_amount_usd='50.00')

        # 5% of 50.00 = 2.50, + 1.50 flat = 4.00
        assert result.commission_amount_usd == Decimal('4.00')
        assert result.seller_payout_usd == Decimal('46.00')

    def test_rounds_half_up_to_cents(self):
        seller = SellerFactory()
        CommissionRuleFactory(seller=seller, category=None, rate_percent='12.50', flat_fee_usd='0.00')

        # 12.50% of 19.99 = 2.49875 -> rounds to 2.50
        result = calculate_commission(seller=seller, category=None, sale_amount_usd='19.99')

        assert result.commission_amount_usd == Decimal('2.50')
        assert result.seller_payout_usd == Decimal('17.49')

    def test_raises_when_no_rule_configured_at_all(self):
        with pytest.raises(CommissionRuleNotFoundError):
            calculate_commission(seller=SellerFactory(), category=None, sale_amount_usd='10.00')

    def test_uses_most_specific_rule(self):
        seller = SellerFactory()
        category = CategoryFactory()
        CommissionRuleFactory(seller=None, category=None, rate_percent='20.00')
        CommissionRuleFactory(seller=seller, category=category, rate_percent='2.00')

        result = calculate_commission(seller=seller, category=category, sale_amount_usd='100.00')

        assert result.commission_amount_usd == Decimal('2.00')

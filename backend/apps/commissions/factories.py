import factory

from .models import CommissionRule


class CommissionRuleFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = CommissionRule

    seller = None
    category = None
    rate_percent = '10.00'
    flat_fee_usd = '0.00'

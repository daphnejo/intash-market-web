import factory

from apps.listings.factories import SellerListingFactory

from .models import Stock, Warehouse


class WarehouseFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Warehouse

    seller = factory.SelfAttribute('listing.seller')
    name = factory.Sequence(lambda n: f'Warehouse {n}')
    code = factory.Sequence(lambda n: f'wh-{n}')

    class Params:
        listing = factory.SubFactory(SellerListingFactory)


class StockFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Stock

    listing = factory.SubFactory(SellerListingFactory)
    warehouse = factory.SubFactory(WarehouseFactory, listing=factory.SelfAttribute('..listing'))
    variant = None
    quantity_on_hand = 0
    quantity_reserved = 0

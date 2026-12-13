import factory

from apps.catalog.factories import ProductFactory
from apps.sellers.factories import SellerFactory

from .models import SellerListing


class SellerListingFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = SellerListing

    seller = factory.SubFactory(SellerFactory)
    product = factory.SubFactory(ProductFactory)
    price_usd = '19.99'

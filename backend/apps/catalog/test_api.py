import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.listings.factories import SellerListingFactory
from apps.listings.models import SellerListingStatus
from apps.inventory.factories import StockFactory

from .factories import (
    BrandFactory,
    CategoryFactory,
    ProductFactory,
    ProductVariantFactory,
)

pytestmark = pytest.mark.django_db


@pytest.fixture
def client():
    return APIClient()


class TestCategoryEndpoint:
    def test_list_returns_only_active_categories(self, client):
        CategoryFactory(name_en='Active One', is_active=True)
        CategoryFactory(name_en='Hidden One', is_active=False)

        response = client.get('/api/v1/catalog/categories/')

        assert response.status_code == status.HTTP_200_OK
        names = [c['name_en'] for c in response.data]
        assert 'Active One' in names
        assert 'Hidden One' not in names

    def test_retrieve_by_slug(self, client):
        category = CategoryFactory(slug='gadgets', name_en='Gadgets')
        response = client.get(f'/api/v1/catalog/categories/{category.slug}/')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['name_en'] == 'Gadgets'

    def test_requires_no_authentication(self, client):
        CategoryFactory()
        response = client.get('/api/v1/catalog/categories/')
        assert response.status_code == status.HTTP_200_OK


class TestProductListEndpoint:
    def test_only_active_products_listed(self, client):
        ProductFactory(name_en='Visible', is_active=True)
        ProductFactory(name_en='Hidden', is_active=False)

        response = client.get('/api/v1/catalog/products/')

        names = [p['name_en'] for p in response.data['results']]
        assert 'Visible' in names
        assert 'Hidden' not in names

    def test_filter_by_category_slug(self, client):
        cat_a = CategoryFactory(slug='phones')
        cat_b = CategoryFactory(slug='laptops')
        ProductFactory(category=cat_a, name_en='Phone X')
        ProductFactory(category=cat_b, name_en='Laptop Y')

        response = client.get('/api/v1/catalog/products/?category__slug=phones')

        names = [p['name_en'] for p in response.data['results']]
        assert names == ['Phone X']

    def test_filter_by_brand_slug(self, client):
        brand = BrandFactory(slug='acme')
        ProductFactory(brand=brand, name_en='Acme Thing')
        ProductFactory(name_en='Other Thing')

        response = client.get('/api/v1/catalog/products/?brand__slug=acme')

        names = [p['name_en'] for p in response.data['results']]
        assert names == ['Acme Thing']

    def test_search_by_name(self, client):
        ProductFactory(name_en='Titanium Phone')
        ProductFactory(name_en='Cotton Jacket')

        response = client.get('/api/v1/catalog/products/?search=Titanium')

        names = [p['name_en'] for p in response.data['results']]
        assert names == ['Titanium Phone']

    def test_product_without_listing_has_null_best_listing(self, client):
        ProductFactory(name_en='Unsellable')
        response = client.get('/api/v1/catalog/products/')
        product_data = next(p for p in response.data['results'] if p['name_en'] == 'Unsellable')
        assert product_data['best_listing'] is None

    def test_product_with_approved_listing_shows_price_and_stock(self, client):
        product = ProductFactory(name_en='Sellable')
        listing = SellerListingFactory(
            product=product, status=SellerListingStatus.APPROVED, is_active=True,
            price_usd='49.99',
        )
        StockFactory(listing=listing, variant=None, quantity_on_hand=5, quantity_reserved=1)

        response = client.get('/api/v1/catalog/products/')

        product_data = next(p for p in response.data['results'] if p['name_en'] == 'Sellable')
        assert product_data['best_listing']['price_usd'] == '49.99'
        assert product_data['best_listing']['in_stock'] is True
        assert product_data['best_listing']['stock_count'] == 4

    def test_pending_review_listing_is_not_shown(self, client):
        product = ProductFactory(name_en='Pending Product')
        SellerListingFactory(product=product, status=SellerListingStatus.PENDING_REVIEW)

        response = client.get('/api/v1/catalog/products/')

        product_data = next(p for p in response.data['results'] if p['name_en'] == 'Pending Product')
        assert product_data['best_listing'] is None

    def test_cheapest_listing_wins_among_multiple_sellers(self, client):
        product = ProductFactory(name_en='Multi Seller Item')
        SellerListingFactory(
            product=product, status=SellerListingStatus.APPROVED, is_active=True, price_usd='30.00'
        )
        cheaper = SellerListingFactory(
            product=product, status=SellerListingStatus.APPROVED, is_active=True, price_usd='20.00'
        )

        response = client.get('/api/v1/catalog/products/')

        product_data = next(p for p in response.data['results'] if p['name_en'] == 'Multi Seller Item')
        assert product_data['best_listing']['listing_id'] == cheaper.id
        assert product_data['best_listing']['price_usd'] == '20.00'


class TestProductDetailEndpoint:
    def test_retrieve_includes_variants_description_and_specs(self, client):
        product = ProductFactory(slug='the-gadget', description_en='Full description here.')
        ProductVariantFactory(product=product, name_en='Red')

        response = client.get('/api/v1/catalog/products/the-gadget/')

        assert response.status_code == status.HTTP_200_OK
        assert response.data['description_en'] == 'Full description here.'
        assert len(response.data['variants']) == 1
        assert response.data['variants'][0]['name_en'] == 'Red'

    def test_variant_in_stock_reflects_its_own_stock_row(self, client):
        product = ProductFactory()
        listing = SellerListingFactory(
            product=product, status=SellerListingStatus.APPROVED, is_active=True
        )
        in_stock_variant = ProductVariantFactory(product=product, sku_suffix='red')
        out_of_stock_variant = ProductVariantFactory(product=product, sku_suffix='blue')
        StockFactory(listing=listing, variant=in_stock_variant, quantity_on_hand=3)
        StockFactory(listing=listing, variant=out_of_stock_variant, quantity_on_hand=0)

        response = client.get(f'/api/v1/catalog/products/{product.slug}/')

        variants_by_id = {v['id']: v for v in response.data['variants']}
        assert variants_by_id[in_stock_variant.id]['in_stock'] is True
        assert variants_by_id[out_of_stock_variant.id]['in_stock'] is False

    def test_404_for_unknown_slug(self, client):
        response = client.get('/api/v1/catalog/products/does-not-exist/')
        assert response.status_code == status.HTTP_404_NOT_FOUND

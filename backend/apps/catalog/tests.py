import pytest
from django.db import IntegrityError

from .factories import (
    BrandFactory,
    CategoryFactory,
    ProductFactory,
    ProductImageFactory,
    ProductSpecificationFactory,
    ProductVariantFactory,
)
from .models import Product

pytestmark = pytest.mark.django_db


class TestCategory:
    def test_str_uses_english_name(self):
        category = CategoryFactory(name_en='Electronics')
        assert str(category) == 'Electronics'

    def test_slug_must_be_unique(self):
        CategoryFactory(slug='electronics')
        with pytest.raises(IntegrityError):
            CategoryFactory(slug='electronics')


class TestBrand:
    def test_name_must_be_unique(self):
        BrandFactory(name='Acme')
        with pytest.raises(IntegrityError):
            BrandFactory(name='Acme')


class TestProduct:
    def test_sku_must_be_unique(self):
        ProductFactory(sku='SKU-000001')
        with pytest.raises(IntegrityError):
            ProductFactory(sku='SKU-000001')

    def test_deleting_category_with_products_is_protected(self):
        product = ProductFactory()
        with pytest.raises(Exception):
            product.category.delete()
        assert Product.objects.filter(pk=product.pk).exists()

    def test_brand_can_be_null(self):
        category = CategoryFactory()
        product = ProductFactory(category=category, brand=None)
        assert product.brand is None


class TestProductVariant:
    def test_variant_belongs_to_product(self):
        product = ProductFactory()
        variant = ProductVariantFactory(product=product, name_en='Red', sku_suffix='red')
        assert variant in product.variants.all()

    def test_sku_suffix_unique_per_product(self):
        product = ProductFactory()
        ProductVariantFactory(product=product, sku_suffix='red')
        with pytest.raises(IntegrityError):
            ProductVariantFactory(product=product, sku_suffix='red')

    def test_same_sku_suffix_allowed_on_different_products(self):
        ProductVariantFactory(sku_suffix='red')
        ProductVariantFactory(sku_suffix='red')  # different product via SubFactory


class TestProductImage:
    def test_only_one_primary_image_per_product(self):
        product = ProductFactory()
        ProductImageFactory(product=product, is_primary=True)
        with pytest.raises(IntegrityError):
            ProductImageFactory(product=product, is_primary=True)

    def test_multiple_non_primary_images_allowed(self):
        product = ProductFactory()
        ProductImageFactory(product=product, is_primary=False)
        ProductImageFactory(product=product, is_primary=False)
        assert product.images.count() == 2

    def test_different_products_can_each_have_a_primary_image(self):
        ProductImageFactory(is_primary=True)
        ProductImageFactory(is_primary=True)  # different product via SubFactory


class TestProductSpecification:
    def test_spec_ordering(self):
        product = ProductFactory()
        ProductSpecificationFactory(product=product, label_en='Battery', sort_order=2)
        ProductSpecificationFactory(product=product, label_en='Display', sort_order=1)
        labels = list(product.specifications.values_list('label_en', flat=True))
        assert labels == ['Display', 'Battery']

import factory

from .models import (
    Brand,
    Category,
    Product,
    ProductImage,
    ProductSpecification,
    ProductVariant,
)


class CategoryFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Category

    slug = factory.Sequence(lambda n: f'category-{n}')
    name_uz = factory.Sequence(lambda n: f'Kategoriya {n}')
    name_ru = factory.Sequence(lambda n: f'Категория {n}')
    name_en = factory.Sequence(lambda n: f'Category {n}')
    icon_key = 'smartphone'
    accent_tone = '#6366F1'


class BrandFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Brand

    name = factory.Sequence(lambda n: f'Brand {n}')
    slug = factory.Sequence(lambda n: f'brand-{n}')


class ProductFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Product

    sku = factory.Sequence(lambda n: f'SKU-{n:06d}')
    slug = factory.Sequence(lambda n: f'product-{n}')
    category = factory.SubFactory(CategoryFactory)
    brand = factory.SubFactory(BrandFactory)
    name_uz = factory.Sequence(lambda n: f'Mahsulot {n}')
    name_ru = factory.Sequence(lambda n: f'Продукт {n}')
    name_en = factory.Sequence(lambda n: f'Product {n}')
    visual_type = 'smartphone'


class ProductVariantFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = ProductVariant

    product = factory.SubFactory(ProductFactory)
    name_uz = 'Qora'
    name_ru = 'Чёрный'
    name_en = 'Black'
    color_hex = '#000000'


class ProductImageFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = ProductImage

    product = factory.SubFactory(ProductFactory)
    image = factory.django.ImageField(filename='product.jpg', color='blue')


class ProductSpecificationFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = ProductSpecification

    product = factory.SubFactory(ProductFactory)
    label_uz = 'Ekran'
    label_ru = 'Экран'
    label_en = 'Display'
    value_uz = '6.1"'
    value_ru = '6.1"'
    value_en = '6.1"'

import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.catalog.models import (
    Brand,
    Category,
    Product,
    ProductImage,
    ProductSpecification,
    ProductVariant,
)
from apps.inventory.models import Stock, Warehouse
from apps.listings.models import SellerListing, SellerListingStatus
from apps.sellers.models import Seller

FIXTURES_DIR = Path(__file__).resolve().parent.parent.parent / 'fixtures'


class Command(BaseCommand):
    help = (
        'Load the frontend demo catalog (categories + products, converted from '
        'intash-market-web/src/data/*.ts) as real Category/Brand/Product rows, '
        'with an approved SellerListing + Stock under the platform seller for '
        'each one. Idempotent — safe to re-run.'
    )

    @transaction.atomic
    def handle(self, *args, **options):
        platform_seller = Seller.objects.filter(is_platform=True).first()
        if platform_seller is None:
            self.stderr.write(self.style.ERROR(
                'No platform seller found — run `manage.py seed_platform_seller` first.'
            ))
            return

        warehouse, _created = Warehouse.objects.get_or_create(
            seller=platform_seller,
            code='main',
            defaults={'name': 'Main Warehouse'},
        )

        categories_data = json.loads((FIXTURES_DIR / 'demo_categories.json').read_text())
        products_data = json.loads((FIXTURES_DIR / 'demo_products.json').read_text())

        category_by_mock_id = {}
        for i, cat in enumerate(categories_data):
            category, _ = Category.objects.update_or_create(
                slug=cat['slug'],
                defaults={
                    'name_uz': cat['name']['uz'],
                    'name_ru': cat['name']['ru'],
                    'name_en': cat['name']['en'],
                    'description_uz': cat.get('description', {}).get('uz', ''),
                    'description_ru': cat.get('description', {}).get('ru', ''),
                    'description_en': cat.get('description', {}).get('en', ''),
                    'icon_key': cat['iconKey'],
                    'accent_tone': cat['accentTone'],
                    'sort_order': i,
                },
            )
            category_by_mock_id[cat['id']] = category
        self.stdout.write(f'Categories: {len(categories_data)}')

        brand_cache = {}
        products_created = 0
        listings_created = 0
        stock_rows_created = 0

        for product in products_data:
            brand_name = product.get('brand')
            brand = None
            if brand_name:
                if brand_name not in brand_cache:
                    from django.utils.text import slugify
                    brand_cache[brand_name], _ = Brand.objects.get_or_create(
                        name=brand_name, defaults={'slug': slugify(brand_name)}
                    )
                brand = brand_cache[brand_name]

            category = category_by_mock_id.get(product['categoryId'])
            if category is None:
                self.stderr.write(self.style.WARNING(
                    f"Skipping {product['sku']}: unknown categoryId {product['categoryId']!r}"
                ))
                continue

            db_product, created = Product.objects.update_or_create(
                sku=product['sku'],
                defaults={
                    'slug': product['slug'],
                    'category': category,
                    'brand': brand,
                    'name_uz': product['name']['uz'],
                    'name_ru': product['name']['ru'],
                    'name_en': product['name']['en'],
                    'short_description_uz': product.get('shortDescription', {}).get('uz', ''),
                    'short_description_ru': product.get('shortDescription', {}).get('ru', ''),
                    'short_description_en': product.get('shortDescription', {}).get('en', ''),
                    'description_uz': product.get('description', {}).get('uz', ''),
                    'description_ru': product.get('description', {}).get('ru', ''),
                    'description_en': product.get('description', {}).get('en', ''),
                    'visual_type': product['visualType'],
                },
            )
            if created:
                products_created += 1

            # Specifications (replace wholesale on every run, so re-seeding stays in sync)
            db_product.specifications.all().delete()
            for i, spec in enumerate(product.get('specifications', [])):
                ProductSpecification.objects.create(
                    product=db_product,
                    label_uz=spec['label']['uz'], label_ru=spec['label']['ru'], label_en=spec['label']['en'],
                    value_uz=spec['value']['uz'], value_ru=spec['value']['ru'], value_en=spec['value']['en'],
                    sort_order=i,
                )

            # Variants (+ per-variant stock)
            variants = product.get('variants') or []
            variant_objs = []
            for i, variant in enumerate(variants):
                db_variant, _ = ProductVariant.objects.update_or_create(
                    product=db_product,
                    sku_suffix=variant['id'],
                    defaults={
                        'name_uz': variant['name']['uz'],
                        'name_ru': variant['name']['ru'],
                        'name_en': variant['name']['en'],
                        'color_hex': (variant.get('colorHex') or '')[:7],
                        'price_delta_usd': variant.get('priceDeltaUsd', 0),
                        'sort_order': i,
                    },
                )
                variant_objs.append((db_variant, variant.get('inStock', True)))

            # One approved SellerListing per product, under the platform seller
            listing, listing_created = SellerListing.objects.update_or_create(
                seller=platform_seller,
                product=db_product,
                defaults={
                    'price_usd': product['priceUsd'],
                    'compare_at_price_usd': product.get('originalPriceUsd'),
                    'status': SellerListingStatus.APPROVED,
                    'is_active': True,
                },
            )
            if listing_created:
                listings_created += 1

            stock_count = product.get('stockCount', 0) if product.get('inStock') else 0
            if variant_objs:
                for db_variant, in_stock in variant_objs:
                    _, stock_created = Stock.objects.update_or_create(
                        warehouse=warehouse,
                        listing=listing,
                        variant=db_variant,
                        defaults={'quantity_on_hand': stock_count if in_stock else 0},
                    )
                    if stock_created:
                        stock_rows_created += 1
            else:
                _, stock_created = Stock.objects.update_or_create(
                    warehouse=warehouse,
                    listing=listing,
                    variant=None,
                    defaults={'quantity_on_hand': stock_count},
                )
                if stock_created:
                    stock_rows_created += 1

        self.stdout.write(self.style.SUCCESS(
            f'Products: {products_created} created (of {len(products_data)} total). '
            f'Listings: {listings_created} created. Stock rows: {stock_rows_created} created.'
        ))

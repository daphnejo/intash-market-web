from django.db.models import Sum
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.listings.models import SellerListingStatus

from .models import Brand, Category, Product, ProductImage, ProductSpecification, ProductVariant


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = [
            'id', 'slug', 'name_uz', 'name_ru', 'name_en',
            'description_uz', 'description_ru', 'description_en',
            'icon_key', 'accent_tone', 'sort_order',
        ]


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'logo']


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'sort_order', 'is_primary', 'variant']


class ProductSpecificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductSpecification
        fields = [
            'id', 'label_uz', 'label_ru', 'label_en', 'value_uz', 'value_ru', 'value_en',
            'sort_order',
        ]


class ProductVariantSerializer(serializers.ModelSerializer):
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = [
            'id', 'name_uz', 'name_ru', 'name_en', 'sku_suffix', 'color_hex',
            'price_delta_usd', 'sort_order', 'in_stock',
        ]

    @extend_schema_field(serializers.BooleanField())
    def get_in_stock(self, obj):
        best_listing = self.context.get('best_listing')
        if best_listing is None:
            return False
        stock = best_listing.stock_entries.filter(variant=obj).first()
        return bool(stock and stock.quantity_available > 0)


class BestListingSerializer(serializers.Serializer):
    """The cheapest approved+active SellerListing for a Product — the
    offer actually shown to buyers. A Product can have zero (not sellable
    right now) or many (one per seller); this is the one surfaced on the
    public storefront for this phase."""

    listing_id = serializers.IntegerField()
    seller_id = serializers.IntegerField()
    seller_name = serializers.CharField()
    price_usd = serializers.DecimalField(max_digits=10, decimal_places=2)
    compare_at_price_usd = serializers.DecimalField(
        max_digits=10, decimal_places=2, allow_null=True
    )
    in_stock = serializers.BooleanField()
    stock_count = serializers.IntegerField()


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight representation for catalog/search listing pages."""

    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    best_listing = serializers.SerializerMethodField()
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'sku', 'slug', 'category', 'brand',
            'name_uz', 'name_ru', 'name_en',
            'short_description_uz', 'short_description_ru', 'short_description_en',
            'visual_type', 'best_listing', 'primary_image',
        ]

    def _best_listing(self, obj):
        """The cheapest approved+active SellerListing for this Product,
        memoized per-instance so get_best_listing() and get_variants()
        (which needs it for per-variant stock) don't each re-query."""
        if not hasattr(obj, '_best_listing_cache'):
            obj._best_listing_cache = (
                obj.listings.filter(status=SellerListingStatus.APPROVED, is_active=True)
                .select_related('seller')
                .order_by('price_usd')
                .first()
            )
        return obj._best_listing_cache

    @extend_schema_field(BestListingSerializer(allow_null=True))
    def get_best_listing(self, obj):
        best = self._best_listing(obj)
        if best is None:
            return None

        agg = best.stock_entries.aggregate(
            on_hand=Sum('quantity_on_hand'), reserved=Sum('quantity_reserved')
        )
        on_hand = agg['on_hand'] or 0
        reserved = agg['reserved'] or 0
        available = on_hand - reserved

        return BestListingSerializer({
            'listing_id': best.id,
            'seller_id': best.seller_id,
            'seller_name': best.seller.name,
            'price_usd': best.price_usd,
            'compare_at_price_usd': best.compare_at_price_usd,
            'in_stock': available > 0,
            'stock_count': available,
        }).data

    @extend_schema_field(serializers.URLField(allow_null=True))
    def get_primary_image(self, obj):
        image = next((i for i in obj.images.all() if i.is_primary), None)
        request = self.context.get('request')
        if image and request is not None:
            return request.build_absolute_uri(image.image.url)
        return image.image.url if image else None


class ProductDetailSerializer(ProductListSerializer):
    description_uz = serializers.CharField()
    description_ru = serializers.CharField()
    description_en = serializers.CharField()
    variants = serializers.SerializerMethodField()
    images = ProductImageSerializer(many=True, read_only=True)
    specifications = ProductSpecificationSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            'description_uz', 'description_ru', 'description_en',
            'variants', 'images', 'specifications',
        ]

    @extend_schema_field(ProductVariantSerializer(many=True))
    def get_variants(self, obj):
        context = {**self.context, 'best_listing': self._best_listing(obj)}
        return ProductVariantSerializer(obj.variants.all(), many=True, context=context).data

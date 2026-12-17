from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets
from rest_framework.permissions import AllowAny

from .models import Brand, Category, Product
from .serializers import (
    BrandSerializer,
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """Public, read-only. GET /api/v1/catalog/categories/, .../{slug}/"""

    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    pagination_class = None
    lookup_field = 'slug'


class BrandViewSet(viewsets.ReadOnlyModelViewSet):
    """Public, read-only. GET /api/v1/catalog/brands/, .../{slug}/"""

    queryset = Brand.objects.filter(is_active=True)
    serializer_class = BrandSerializer
    permission_classes = [AllowAny]
    pagination_class = None
    lookup_field = 'slug'


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """Public, read-only storefront browsing.
    GET /api/v1/catalog/products/?category=<slug>&brand=<slug>&search=<q>
    GET /api/v1/catalog/products/{slug}/
    """

    permission_classes = [AllowAny]
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = {
        'category__slug': ['exact'],
        'brand__slug': ['exact'],
    }
    search_fields = ['name_uz', 'name_ru', 'name_en', 'sku']
    ordering_fields = ['created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        return (
            Product.objects.filter(is_active=True)
            .select_related('category', 'brand')
            .prefetch_related('images', 'specifications', 'variants')
        )

    def get_serializer_class(self):
        return ProductDetailSerializer if self.action == 'retrieve' else ProductListSerializer

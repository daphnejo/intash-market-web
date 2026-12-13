from django.contrib import admin

from .models import (
    Brand,
    Category,
    Product,
    ProductImage,
    ProductSpecification,
    ProductVariant,
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name_en', 'slug', 'icon_key', 'sort_order', 'is_active')
    list_filter = ('is_active', 'icon_key')
    search_fields = ('name_uz', 'name_ru', 'name_en', 'slug')
    prepopulated_fields = {'slug': ('name_en',)}


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0


class ProductSpecificationInline(admin.TabularInline):
    model = ProductSpecification
    extra = 0


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('sku', 'name_en', 'category', 'brand', 'visual_type', 'is_active')
    list_filter = ('is_active', 'category', 'brand', 'visual_type')
    search_fields = ('sku', 'slug', 'name_uz', 'name_ru', 'name_en')
    prepopulated_fields = {'slug': ('name_en',)}
    inlines = [ProductVariantInline, ProductImageInline, ProductSpecificationInline]

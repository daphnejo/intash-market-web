from django.contrib import admin

from .models import Stock, StockMovement, Warehouse


@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'seller', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('name', 'code', 'seller__name')


@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = (
        'listing', 'variant', 'warehouse', 'quantity_on_hand',
        'quantity_reserved', 'quantity_available',
    )
    list_filter = ('warehouse',)
    search_fields = ('listing__product__sku', 'listing__product__name_en', 'warehouse__code')
    readonly_fields = ('quantity_on_hand', 'quantity_reserved')


@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = (
        'stock', 'movement_type', 'quantity_delta', 'quantity_on_hand_after',
        'quantity_reserved_after', 'created_by', 'created_at',
    )
    list_filter = ('movement_type',)
    search_fields = ('stock__listing__product__sku', 'reference')
    readonly_fields = [f.name for f in StockMovement._meta.fields]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

from django.contrib import admin

from .models import SellerListing


@admin.register(SellerListing)
class SellerListingAdmin(admin.ModelAdmin):
    list_display = (
        'product', 'seller', 'status', 'price_usd', 'is_active', 'reviewed_by', 'updated_at',
    )
    list_filter = ('status', 'is_active')
    search_fields = ('product__sku', 'product__name_en', 'seller__name', 'listing_sku')
    readonly_fields = ('reviewed_by', 'reviewed_at')
    actions = ['approve_selected', 'reject_selected']

    @admin.action(description='Approve selected pending listings')
    def approve_selected(self, request, queryset):
        count = 0
        for listing in queryset.filter(status='pending_review'):
            listing.approve(reviewed_by=request.user)
            count += 1
        self.message_user(request, f'{count} listing(s) approved.')

    @admin.action(description='Reject selected pending listings')
    def reject_selected(self, request, queryset):
        count = 0
        for listing in queryset.filter(status='pending_review'):
            listing.reject(reviewed_by=request.user, reason='Rejected via admin bulk action.')
            count += 1
        self.message_user(request, f'{count} listing(s) rejected.')

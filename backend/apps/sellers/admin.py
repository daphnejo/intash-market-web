from django.contrib import admin

from .models import Seller, SellerApplication, SellerMember


class SellerMemberInline(admin.TabularInline):
    model = SellerMember
    extra = 0


@admin.register(Seller)
class SellerAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_platform', 'is_active', 'created_at')
    list_filter = ('is_platform', 'is_active')
    search_fields = ('name', 'slug', 'contact_email')
    prepopulated_fields = {'slug': ('name',)}
    inlines = [SellerMemberInline]


@admin.register(SellerApplication)
class SellerApplicationAdmin(admin.ModelAdmin):
    list_display = ('business_name', 'applicant', 'status', 'reviewed_by', 'created_at')
    list_filter = ('status',)
    search_fields = ('business_name', 'applicant__phone', 'applicant__email')
    readonly_fields = ('reviewed_by', 'reviewed_at', 'resulting_seller')


@admin.register(SellerMember)
class SellerMemberAdmin(admin.ModelAdmin):
    list_display = ('seller', 'user', 'role', 'created_at')
    list_filter = ('role',)
    search_fields = ('seller__name', 'user__phone', 'user__email')

from django.contrib import admin

from .models import CommissionRule


@admin.register(CommissionRule)
class CommissionRuleAdmin(admin.ModelAdmin):
    list_display = ('seller', 'category', 'rate_percent', 'flat_fee_usd', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('seller__name', 'category__name_en')

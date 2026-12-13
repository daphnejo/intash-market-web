from django.contrib import admin

from .models import AuditLogEntry


@admin.register(AuditLogEntry)
class AuditLogEntryAdmin(admin.ModelAdmin):
    list_display = ('created_at', 'actor', 'action', 'content_type', 'object_id', 'object_repr')
    list_filter = ('action', 'content_type')
    search_fields = ('object_repr', 'note', 'actor__phone', 'actor__email')
    readonly_fields = [f.name for f in AuditLogEntry._meta.fields]

    def has_module_permission(self, request):
        return request.user.is_active and (
            request.user.is_superuser or request.user.has_perm('users.view_audit_log')
        )

    def has_view_permission(self, request, obj=None):
        return self.has_module_permission(request)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

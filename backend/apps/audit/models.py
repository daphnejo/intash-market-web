from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from django.db import models


class AuditLogEntry(models.Model):
    """Append-only record of a notable action taken on some object
    (approvals, rejections, suspensions, ...). Written only through
    apps.audit.services.log_action — never edited or deleted after the
    fact. Gated for viewing by the `users.view_audit_log` permission
    (see apps.audit.admin)."""

    actor = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_log_entries',
        help_text='Null for actions taken by the system itself, not a user.',
    )
    action = models.CharField(
        max_length=50, help_text='e.g. "seller_application.approve", "seller_listing.suspend".'
    )
    content_type = models.ForeignKey(
        ContentType, on_delete=models.SET_NULL, null=True, blank=True
    )
    object_id = models.PositiveBigIntegerField(null=True, blank=True)
    content_object = GenericForeignKey('content_type', 'object_id')
    object_repr = models.CharField(
        max_length=300, blank=True, help_text='Snapshot of str(instance) at the time of the action.'
    )
    changes = models.JSONField(default=dict, blank=True)
    note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['content_type', 'object_id']),
        ]
        verbose_name_plural = 'audit log entries'

    def __str__(self):
        who = self.actor or 'system'
        return f'{who}: {self.action} on {self.object_repr or self.content_type}'

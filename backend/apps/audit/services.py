"""
Central write path for the audit log. Any step that approves, rejects,
suspends or otherwise changes the state of something important should
call log_action() rather than writing AuditLogEntry directly, so the
object-snapshot and generic-FK handling stay consistent everywhere.
"""

from django.contrib.contenttypes.models import ContentType

from .models import AuditLogEntry


def log_action(*, actor, action, instance=None, changes=None, note=''):
    content_type = None
    object_id = None
    object_repr = ''

    if instance is not None:
        content_type = ContentType.objects.get_for_model(instance)
        object_id = instance.pk
        object_repr = str(instance)[:300]

    return AuditLogEntry.objects.create(
        actor=actor,
        action=action,
        content_type=content_type,
        object_id=object_id,
        object_repr=object_repr,
        changes=changes or {},
        note=note,
    )

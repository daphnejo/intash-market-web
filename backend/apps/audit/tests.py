import pytest
from django.contrib.contenttypes.models import ContentType

from apps.sellers.factories import SellerApplicationFactory
from apps.users.factories import UserFactory

from .models import AuditLogEntry
from .services import log_action

pytestmark = pytest.mark.django_db


class TestLogAction:
    def test_log_action_without_instance(self):
        actor = UserFactory()
        entry = log_action(actor=actor, action='system.noop', note='no target object')

        assert entry.actor == actor
        assert entry.action == 'system.noop'
        assert entry.content_type is None
        assert entry.object_id is None
        assert entry.object_repr == ''

    def test_log_action_with_instance_snapshots_repr_and_type(self):
        actor = UserFactory()
        application = SellerApplicationFactory(business_name='Snap Shop')

        entry = log_action(actor=actor, action='seller_application.note', instance=application)

        assert entry.content_type == ContentType.objects.get_for_model(application)
        assert entry.object_id == application.pk
        assert entry.object_repr == str(application)
        assert 'Snap Shop' in entry.object_repr

    def test_log_action_actor_can_be_none_for_system_actions(self):
        entry = log_action(actor=None, action='system.cron_cleanup')
        assert entry.actor is None

    def test_changes_payload_is_stored(self):
        entry = log_action(
            actor=UserFactory(),
            action='seller_application.approve',
            changes={'status': ['pending', 'approved']},
        )
        assert entry.changes == {'status': ['pending', 'approved']}


class TestModerationActionsAreAudited:
    def test_approving_an_application_writes_an_audit_entry(self):
        application = SellerApplicationFactory()
        reviewer = UserFactory()

        application.approve(reviewed_by=reviewer)

        entry = AuditLogEntry.objects.filter(action='seller_application.approve').latest('created_at')
        assert entry.actor == reviewer
        assert entry.object_id == application.pk
        assert entry.changes == {'status': ['pending', 'approved']}

    def test_rejecting_an_application_writes_an_audit_entry_with_reason(self):
        application = SellerApplicationFactory()
        reviewer = UserFactory()

        application.reject(reviewed_by=reviewer, reason='Missing documents')

        entry = AuditLogEntry.objects.filter(action='seller_application.reject').latest('created_at')
        assert entry.note == 'Missing documents'


class TestAuditAdminPermission:
    def test_regular_user_cannot_view_audit_log(self):
        from django.test import RequestFactory

        from .admin import AuditLogEntryAdmin

        user = UserFactory()
        request = RequestFactory().get('/admin/audit/auditlogentry/')
        request.user = user

        admin_instance = AuditLogEntryAdmin(AuditLogEntry, None)
        assert admin_instance.has_module_permission(request) is False

    def test_user_with_permission_can_view(self):
        from django.contrib.auth.models import Permission
        from django.test import RequestFactory

        from .admin import AuditLogEntryAdmin

        user = UserFactory()
        perm = Permission.objects.get(codename='view_audit_log')
        user.user_permissions.add(perm)

        request = RequestFactory().get('/admin/audit/auditlogentry/')
        request.user = user

        admin_instance = AuditLogEntryAdmin(AuditLogEntry, None)
        assert admin_instance.has_module_permission(request) is True

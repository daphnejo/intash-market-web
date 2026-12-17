from django.contrib.auth.models import Group, Permission
from django.core.management.base import BaseCommand
from django.db import transaction

# Maps each RBAC group to the permissions ("app_label.codename") it should
# hold. Idempotent and re-runnable: as later steps add Sellers, Catalog,
# Listings, Inventory, Commissions and Audit models (each contributing its
# own add/change/delete/view permissions, plus any custom ones), extend the
# relevant list here and re-run `manage.py seed_roles`. A codename that
# doesn't exist yet (its app isn't migrated) is skipped with a warning
# rather than failing the whole command, so this is safe to run early.
ROLE_PERMISSIONS = {
    'customer': [],
    'seller': [
        'users.access_seller_dashboard',
    ],
    'seller_staff': [
        'users.access_seller_dashboard',
    ],
    'moderator': [
        'users.moderate_listings',
    ],
    'platform_admin': [
        'users.access_seller_dashboard',
        'users.review_seller_applications',
        'users.moderate_listings',
        'users.manage_commissions',
        'users.view_audit_log',
    ],
}


class Command(BaseCommand):
    help = (
        'Seed RBAC groups (customer, seller, seller_staff, moderator, '
        'platform_admin) and assign them their permissions. Idempotent.'
    )

    @transaction.atomic
    def handle(self, *args, **options):
        for group_name, perm_codenames in ROLE_PERMISSIONS.items():
            group, created = Group.objects.get_or_create(name=group_name)
            self.stdout.write(
                f'{"Created" if created else "Found"} group "{group_name}"'
            )

            perms = []
            for codename in perm_codenames:
                app_label, code = codename.split('.', 1)
                try:
                    perms.append(
                        Permission.objects.get(
                            content_type__app_label=app_label, codename=code
                        )
                    )
                except Permission.DoesNotExist:
                    self.stderr.write(
                        self.style.WARNING(
                            f'  permission "{codename}" not found yet — '
                            'skipping (its app/model may not be migrated)'
                        )
                    )

            group.permissions.set(perms)
            self.stdout.write(f'  assigned {len(perms)} permission(s)')

        self.stdout.write(self.style.SUCCESS('RBAC groups seeded.'))

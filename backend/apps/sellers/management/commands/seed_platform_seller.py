from django.core.management.base import BaseCommand

from apps.sellers.models import Seller

PLATFORM_SELLER_DEFAULTS = {
    'name': 'INT Market',
    'description': 'First-party seller for products sold directly by INT Market.',
    'contact_email': 'marketplace@intmarket.uz',
    'contact_phone': '+998000000000',
    'is_platform': True,
    'is_active': True,
}


class Command(BaseCommand):
    help = 'Create the single built-in first-party (platform) Seller. Idempotent.'

    def handle(self, *args, **options):
        seller, created = Seller.objects.get_or_create(
            is_platform=True, defaults=PLATFORM_SELLER_DEFAULTS
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f'Created platform seller "{seller.name}".'))
        else:
            self.stdout.write(f'Platform seller already exists: "{seller.name}".')

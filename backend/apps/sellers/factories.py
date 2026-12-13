import factory

from apps.users.factories import UserFactory

from .models import Seller, SellerApplication, SellerMember


class SellerFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Seller

    name = factory.Sequence(lambda n: f'Test Seller {n}')
    contact_email = factory.Sequence(lambda n: f'seller{n}@example.com')
    contact_phone = factory.Sequence(lambda n: f'+99891{n:07d}')


class SellerMemberFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = SellerMember

    seller = factory.SubFactory(SellerFactory)
    user = factory.SubFactory(UserFactory)
    role = 'staff'


class SellerApplicationFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = SellerApplication

    applicant = factory.SubFactory(UserFactory)
    business_name = factory.Sequence(lambda n: f'Applicant Business {n}')
    business_description = 'A business applying to sell on the marketplace.'
    contact_email = factory.Sequence(lambda n: f'applicant{n}@example.com')
    contact_phone = factory.Sequence(lambda n: f'+99893{n:07d}')

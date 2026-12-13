import factory

from .models import User


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
        skip_postgeneration_save = True

    phone = factory.Sequence(lambda n: f'+99890{n:07d}')
    email = factory.Sequence(lambda n: f'user{n}@example.com')
    full_name = factory.Faker('name')

    @factory.post_generation
    def password(self, create, extracted, **kwargs):
        self.set_password(extracted or 'TestPass123!')
        if create:
            self.save(update_fields=['password'])

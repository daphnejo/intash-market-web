import pytest
from django.contrib.auth.models import Group
from django.core.management import call_command
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from .factories import UserFactory
from .management.commands.seed_roles import ROLE_PERMISSIONS
from .models import User

pytestmark = pytest.mark.django_db


@pytest.fixture
def client():
    return APIClient()


class TestRegister:
    def test_register_creates_user(self, client):
        url = reverse('auth:register')
        payload = {
            'phone': '+998901112233',
            'email': 'new@example.com',
            'full_name': 'New User',
            'password': 'StrongPass123!',
            'password_confirm': 'StrongPass123!',
        }
        response = client.post(url, payload, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert User.objects.filter(phone='+998901112233').exists()
        user = User.objects.get(phone='+998901112233')
        assert user.check_password('StrongPass123!')
        assert 'password' not in response.data

    def test_register_password_mismatch(self, client):
        url = reverse('auth:register')
        payload = {
            'phone': '+998901112244',
            'email': 'mismatch@example.com',
            'full_name': 'Mismatch',
            'password': 'StrongPass123!',
            'password_confirm': 'Different123!',
        }
        response = client.post(url, payload, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'password_confirm' in response.data

    def test_register_duplicate_phone_rejected(self, client):
        UserFactory(phone='+998900000001')
        url = reverse('auth:register')
        payload = {
            'phone': '+998900000001',
            'email': 'dup@example.com',
            'full_name': 'Dup',
            'password': 'StrongPass123!',
            'password_confirm': 'StrongPass123!',
        }
        response = client.post(url, payload, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'phone' in response.data


class TestLogin:
    def test_login_with_valid_credentials_returns_tokens(self, client):
        UserFactory(phone='+998901234567', email='login@example.com')
        url = reverse('auth:login')
        response = client.post(
            url, {'phone': '+998901234567', 'password': 'TestPass123!'}, format='json'
        )
        assert response.status_code == status.HTTP_200_OK
        assert 'access' in response.data
        assert 'refresh' in response.data
        assert response.data['user']['phone'] == '+998901234567'

    def test_login_with_wrong_password_rejected(self, client):
        UserFactory(phone='+998901234568')
        url = reverse('auth:login')
        response = client.post(
            url, {'phone': '+998901234568', 'password': 'WrongPass!'}, format='json'
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestLogout:
    def test_logout_blacklists_refresh_token(self, client):
        user = UserFactory(phone='+998901234569')
        login_resp = client.post(
            reverse('auth:login'),
            {'phone': '+998901234569', 'password': 'TestPass123!'},
            format='json',
        )
        access = login_resp.data['access']
        refresh = login_resp.data['refresh']

        client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        response = client.post(reverse('auth:logout'), {'refresh': refresh}, format='json')
        assert response.status_code == status.HTTP_205_RESET_CONTENT

        refresh_resp = client.post(reverse('auth:refresh'), {'refresh': refresh}, format='json')
        assert refresh_resp.status_code == status.HTTP_401_UNAUTHORIZED


class TestMe:
    def test_me_requires_auth(self, client):
        response = client.get(reverse('users:me'))
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_me_returns_current_user(self, client):
        user = UserFactory(phone='+998901234570', full_name='Ali Aliyev')
        login_resp = client.post(
            reverse('auth:login'),
            {'phone': '+998901234570', 'password': 'TestPass123!'},
            format='json',
        )
        access = login_resp.data['access']
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')

        response = client.get(reverse('users:me'))
        assert response.status_code == status.HTTP_200_OK
        assert response.data['phone'] == '+998901234570'
        assert response.data['full_name'] == 'Ali Aliyev'

    def test_me_update_full_name(self, client):
        user = UserFactory(phone='+998901234571')
        login_resp = client.post(
            reverse('auth:login'),
            {'phone': '+998901234571', 'password': 'TestPass123!'},
            format='json',
        )
        access = login_resp.data['access']
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')

        response = client.patch(reverse('users:me'), {'full_name': 'Updated Name'}, format='json')
        assert response.status_code == status.HTTP_200_OK
        user.refresh_from_db()
        assert user.full_name == 'Updated Name'


class TestUserManager:
    def test_create_user_sets_password_and_defaults(self):
        user = User.objects.create_user(
            phone='+998901234580', email='manager@example.com', password='Secret123!'
        )
        assert user.check_password('Secret123!')
        assert user.is_staff is False
        assert user.is_superuser is False

    def test_create_user_requires_phone(self):
        with pytest.raises(ValueError):
            User.objects.create_user(phone='', email='x@example.com', password='Secret123!')

    def test_create_user_requires_email(self):
        with pytest.raises(ValueError):
            User.objects.create_user(phone='+998901234581', email='', password='Secret123!')

    def test_create_superuser_sets_flags(self):
        user = User.objects.create_superuser(
            phone='+998901234582', email='admin@example.com', password='Secret123!'
        )
        assert user.is_staff is True
        assert user.is_superuser is True

    def test_create_superuser_rejects_is_staff_false(self):
        with pytest.raises(ValueError):
            User.objects.create_superuser(
                phone='+998901234583', email='admin2@example.com',
                password='Secret123!', is_staff=False,
            )

    def test_create_superuser_rejects_is_superuser_false(self):
        with pytest.raises(ValueError):
            User.objects.create_superuser(
                phone='+998901234584', email='admin3@example.com',
                password='Secret123!', is_superuser=False,
            )


class TestUserStringMethods:
    def test_str_and_full_name_prefer_full_name(self):
        user = UserFactory(full_name='Ali Valiyev', phone='+998901234585')
        assert str(user) == 'Ali Valiyev'
        assert user.get_full_name() == 'Ali Valiyev'
        assert user.get_short_name() == 'Ali'

    def test_str_falls_back_to_phone_without_full_name(self):
        user = UserFactory(full_name='', phone='+998901234586')
        assert str(user) == '+998901234586'
        assert user.get_short_name() == '+998901234586'


class TestSeedRolesCommand:
    def test_creates_every_role_group(self):
        call_command('seed_roles')
        group_names = set(Group.objects.values_list('name', flat=True))
        assert group_names == set(ROLE_PERMISSIONS.keys())

    def test_assigns_expected_permission_counts(self):
        call_command('seed_roles')
        for group_name, codenames in ROLE_PERMISSIONS.items():
            group = Group.objects.get(name=group_name)
            assert group.permissions.count() == len(codenames)

    def test_platform_admin_has_all_custom_permissions(self):
        call_command('seed_roles')
        admin_group = Group.objects.get(name='platform_admin')
        codenames = set(admin_group.permissions.values_list('codename', flat=True))
        assert codenames == {
            'access_seller_dashboard',
            'review_seller_applications',
            'moderate_listings',
            'manage_commissions',
            'view_audit_log',
        }

    def test_is_idempotent_on_repeated_runs(self):
        call_command('seed_roles')
        call_command('seed_roles')
        assert Group.objects.filter(name='seller').count() == 1
        seller_group = Group.objects.get(name='seller')
        assert seller_group.permissions.count() == 1

    def test_user_assigned_to_group_gains_its_permissions(self):
        call_command('seed_roles')
        user = UserFactory(phone='+998901234572')
        user.groups.add(Group.objects.get(name='moderator'))
        assert user.has_perm('users.moderate_listings')
        assert not user.has_perm('users.manage_commissions')

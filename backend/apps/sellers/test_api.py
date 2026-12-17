import pytest
from django.contrib.auth.models import Permission
from rest_framework import status
from rest_framework.test import APIClient

from apps.users.factories import UserFactory

from .factories import SellerApplicationFactory
from .models import SellerApplication, SellerApplicationStatus, SellerMemberRole

pytestmark = pytest.mark.django_db


@pytest.fixture
def client():
    return APIClient()


def auth(client, user):
    client.force_authenticate(user=user)
    return client


class TestApplySellerView:
    def test_requires_authentication(self, client):
        response = client.post('/api/v1/sellers/applications/', {
            'business_name': 'My Shop', 'contact_email': 'a@b.com', 'contact_phone': '+998900000011',
        })
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_authenticated_user_can_apply(self, client):
        user = UserFactory()
        auth(client, user)

        response = client.post('/api/v1/sellers/applications/', {
            'business_name': 'My Shop',
            'business_description': 'We sell things.',
            'contact_email': 'shop@example.com',
            'contact_phone': '+998900000012',
        })

        assert response.status_code == status.HTTP_201_CREATED
        application = SellerApplication.objects.get(business_name='My Shop')
        assert application.applicant == user
        assert application.status == SellerApplicationStatus.PENDING


class TestMyApplicationsView:
    def test_only_sees_own_applications(self, client):
        mine = SellerApplicationFactory(applicant=UserFactory())
        other = SellerApplicationFactory()
        auth(client, mine.applicant)

        response = client.get('/api/v1/sellers/applications/mine/')

        ids = [a['id'] for a in response.data['results']]
        assert mine.id in ids
        assert other.id not in ids


class TestMySellerMembershipsView:
    def test_empty_for_user_with_no_memberships(self, client):
        auth(client, UserFactory())
        response = client.get('/api/v1/sellers/me/')
        assert response.data['results'] == []

    def test_shows_membership_after_approval(self, client):
        application = SellerApplicationFactory()
        application.approve(reviewed_by=UserFactory())
        auth(client, application.applicant)

        response = client.get('/api/v1/sellers/me/')

        results = response.data['results']
        assert len(results) == 1
        assert results[0]['role'] == SellerMemberRole.OWNER
        assert results[0]['seller']['name'] == application.business_name


class TestSellerApplicationAdminViewSet:
    def test_requires_review_permission(self, client):
        auth(client, UserFactory())  # ordinary user, no permission
        response = client.get('/api/v1/sellers/applications/admin/')
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_reviewer_can_list_applications(self, client):
        reviewer = UserFactory()
        reviewer.user_permissions.add(
            Permission.objects.get(codename='review_seller_applications')
        )
        SellerApplicationFactory(business_name='Visible Co')
        auth(client, reviewer)

        response = client.get('/api/v1/sellers/applications/admin/')

        assert response.status_code == status.HTTP_200_OK
        names = [a['business_name'] for a in response.data['results']]
        assert 'Visible Co' in names

    def test_filter_by_status(self, client):
        reviewer = UserFactory()
        reviewer.user_permissions.add(
            Permission.objects.get(codename='review_seller_applications')
        )
        pending = SellerApplicationFactory(business_name='Pending Co')
        approved = SellerApplicationFactory(business_name='Approved Co')
        approved.approve(reviewed_by=reviewer)
        auth(client, reviewer)

        response = client.get('/api/v1/sellers/applications/admin/?status=pending')

        names = [a['business_name'] for a in response.data['results']]
        assert names == ['Pending Co']

    def test_approve_action(self, client):
        reviewer = UserFactory()
        reviewer.user_permissions.add(
            Permission.objects.get(codename='review_seller_applications')
        )
        application = SellerApplicationFactory()
        auth(client, reviewer)

        response = client.post(f'/api/v1/sellers/applications/admin/{application.id}/approve/')

        assert response.status_code == status.HTTP_200_OK
        application.refresh_from_db()
        assert application.status == SellerApplicationStatus.APPROVED
        assert application.resulting_seller is not None

    def test_approve_twice_returns_400(self, client):
        reviewer = UserFactory()
        reviewer.user_permissions.add(
            Permission.objects.get(codename='review_seller_applications')
        )
        application = SellerApplicationFactory()
        application.approve(reviewed_by=reviewer)
        auth(client, reviewer)

        response = client.post(f'/api/v1/sellers/applications/admin/{application.id}/approve/')

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_reject_action_with_reason(self, client):
        reviewer = UserFactory()
        reviewer.user_permissions.add(
            Permission.objects.get(codename='review_seller_applications')
        )
        application = SellerApplicationFactory()
        auth(client, reviewer)

        response = client.post(
            f'/api/v1/sellers/applications/admin/{application.id}/reject/',
            {'reason': 'Incomplete paperwork'},
        )

        assert response.status_code == status.HTTP_200_OK
        application.refresh_from_db()
        assert application.status == SellerApplicationStatus.REJECTED
        assert application.rejection_reason == 'Incomplete paperwork'

    def test_regular_applicant_cannot_approve_own_application(self, client):
        application = SellerApplicationFactory()
        auth(client, application.applicant)

        response = client.post(f'/api/v1/sellers/applications/admin/{application.id}/approve/')

        assert response.status_code == status.HTTP_403_FORBIDDEN

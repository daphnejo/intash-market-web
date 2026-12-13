import pytest
from django.db import IntegrityError

from apps.catalog.factories import ProductFactory
from apps.sellers.factories import SellerFactory
from apps.users.factories import UserFactory

from .factories import SellerListingFactory
from .models import SellerListingStatus

pytestmark = pytest.mark.django_db


class TestSellerListingConstraints:
    def test_one_listing_per_seller_per_product(self):
        seller = SellerFactory()
        product = ProductFactory()
        SellerListingFactory(seller=seller, product=product)
        with pytest.raises(IntegrityError):
            SellerListingFactory(seller=seller, product=product)

    def test_same_product_can_have_listings_from_different_sellers(self):
        product = ProductFactory()
        SellerListingFactory(product=product)
        SellerListingFactory(product=product)  # different seller via SubFactory

    def test_negative_price_rejected(self):
        with pytest.raises(IntegrityError):
            SellerListingFactory(price_usd='-5.00')

    def test_defaults_to_draft_and_active(self):
        listing = SellerListingFactory()
        assert listing.status == SellerListingStatus.DRAFT
        assert listing.is_active is True
        assert listing.is_visible_to_buyers is False


class TestModerationWorkflow:
    def test_submit_for_review_from_draft(self):
        listing = SellerListingFactory()
        listing.submit_for_review()
        assert listing.status == SellerListingStatus.PENDING_REVIEW

    def test_cannot_submit_from_approved(self):
        listing = SellerListingFactory()
        listing.submit_for_review()
        listing.approve(reviewed_by=UserFactory())
        with pytest.raises(ValueError):
            listing.submit_for_review()

    def test_approve_sets_reviewer_and_makes_visible(self):
        listing = SellerListingFactory()
        reviewer = UserFactory()
        listing.submit_for_review()

        listing.approve(reviewed_by=reviewer)

        listing.refresh_from_db()
        assert listing.status == SellerListingStatus.APPROVED
        assert listing.reviewed_by == reviewer
        assert listing.reviewed_at is not None
        assert listing.is_visible_to_buyers is True

    def test_cannot_approve_a_draft_directly(self):
        listing = SellerListingFactory()
        with pytest.raises(ValueError):
            listing.approve(reviewed_by=UserFactory())

    def test_reject_sets_reason_and_stays_invisible(self):
        listing = SellerListingFactory()
        reviewer = UserFactory()
        listing.submit_for_review()

        listing.reject(reviewed_by=reviewer, reason='Prohibited item category.')

        listing.refresh_from_db()
        assert listing.status == SellerListingStatus.REJECTED
        assert listing.rejection_reason == 'Prohibited item category.'
        assert listing.is_visible_to_buyers is False

    def test_can_resubmit_after_rejection(self):
        listing = SellerListingFactory()
        reviewer = UserFactory()
        listing.submit_for_review()
        listing.reject(reviewed_by=reviewer, reason='Fix photos.')

        listing.submit_for_review()

        listing.refresh_from_db()
        assert listing.status == SellerListingStatus.PENDING_REVIEW
        assert listing.rejection_reason == ''

    def test_suspend_then_reinstate(self):
        listing = SellerListingFactory()
        reviewer = UserFactory()
        listing.submit_for_review()
        listing.approve(reviewed_by=reviewer)

        listing.suspend(reviewed_by=reviewer, reason='Customer complaints.')
        listing.refresh_from_db()
        assert listing.status == SellerListingStatus.SUSPENDED
        assert listing.is_visible_to_buyers is False

        listing.reinstate(reviewed_by=reviewer)
        listing.refresh_from_db()
        assert listing.status == SellerListingStatus.APPROVED
        assert listing.is_visible_to_buyers is True

    def test_cannot_suspend_a_draft(self):
        listing = SellerListingFactory()
        with pytest.raises(ValueError):
            listing.suspend(reviewed_by=UserFactory())

    def test_seller_pause_hides_even_when_approved(self):
        listing = SellerListingFactory()
        reviewer = UserFactory()
        listing.submit_for_review()
        listing.approve(reviewed_by=reviewer)

        listing.is_active = False
        listing.save(update_fields=['is_active'])

        assert listing.is_visible_to_buyers is False


class TestSellerListingAdmin:
    def test_approve_selected_approves_only_pending_ones(self):
        from django.contrib.admin.sites import AdminSite
        from django.test import RequestFactory

        from .admin import SellerListingAdmin
        from .models import SellerListing, SellerListingStatus

        pending = SellerListingFactory()
        pending.submit_for_review()
        draft = SellerListingFactory()  # stays in draft, should be skipped

        request = RequestFactory().post('/admin/listings/sellerlisting/')
        request.user = UserFactory(is_staff=True, is_superuser=True)
        request._messages = type('_M', (), {'add': lambda *a, **k: None})()

        admin_instance = SellerListingAdmin(SellerListing, AdminSite())
        admin_instance.approve_selected(request, SellerListing.objects.all())

        pending.refresh_from_db()
        draft.refresh_from_db()
        assert pending.status == SellerListingStatus.APPROVED
        assert draft.status == SellerListingStatus.DRAFT

    def test_reject_selected_rejects_only_pending_ones(self):
        from django.contrib.admin.sites import AdminSite
        from django.test import RequestFactory

        from .admin import SellerListingAdmin
        from .models import SellerListing, SellerListingStatus

        pending = SellerListingFactory()
        pending.submit_for_review()

        request = RequestFactory().post('/admin/listings/sellerlisting/')
        request.user = UserFactory(is_staff=True, is_superuser=True)
        request._messages = type('_M', (), {'add': lambda *a, **k: None})()

        admin_instance = SellerListingAdmin(SellerListing, AdminSite())
        admin_instance.reject_selected(request, SellerListing.objects.filter(pk=pending.pk))

        pending.refresh_from_db()
        assert pending.status == SellerListingStatus.REJECTED

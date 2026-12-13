import pytest
from django.db import IntegrityError

from apps.catalog.factories import ProductVariantFactory
from apps.users.factories import UserFactory

from .exceptions import InsufficientStockError
from .factories import StockFactory, WarehouseFactory
from .models import Stock, StockMovementType
from .services import (
    adjust_stock,
    fulfill_reservation,
    get_or_create_stock,
    receive_stock,
    release_reservation,
    reserve_stock,
)

pytestmark = pytest.mark.django_db


class TestStockConstraints:
    def test_duplicate_stock_row_without_variant_rejected(self):
        stock = StockFactory()
        with pytest.raises(IntegrityError):
            Stock.objects.create(warehouse=stock.warehouse, listing=stock.listing, variant=None)

    def test_duplicate_stock_row_with_variant_rejected(self):
        stock = StockFactory()
        variant = ProductVariantFactory(product=stock.listing.product)
        Stock.objects.create(warehouse=stock.warehouse, listing=stock.listing, variant=variant)
        with pytest.raises(IntegrityError):
            Stock.objects.create(warehouse=stock.warehouse, listing=stock.listing, variant=variant)

    def test_different_variants_on_same_listing_allowed(self):
        stock = StockFactory()
        v1 = ProductVariantFactory(product=stock.listing.product, sku_suffix='a')
        v2 = ProductVariantFactory(product=stock.listing.product, sku_suffix='b')
        Stock.objects.create(warehouse=stock.warehouse, listing=stock.listing, variant=v1)
        Stock.objects.create(warehouse=stock.warehouse, listing=stock.listing, variant=v2)

    def test_reserved_cannot_exceed_on_hand_at_db_level(self):
        with pytest.raises(IntegrityError):
            StockFactory(quantity_on_hand=1, quantity_reserved=2)

    def test_quantity_available_is_on_hand_minus_reserved(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=3)
        assert stock.quantity_available == 7


class TestGetOrCreateStock:
    def test_returns_existing_row(self):
        stock = StockFactory()
        found = get_or_create_stock(warehouse=stock.warehouse, listing=stock.listing, variant=None)
        assert found.pk == stock.pk

    def test_creates_at_zero(self):
        warehouse = WarehouseFactory()
        from apps.listings.factories import SellerListingFactory
        listing = SellerListingFactory(seller=warehouse.seller)
        stock = get_or_create_stock(warehouse=warehouse, listing=listing, variant=None)
        assert stock.quantity_on_hand == 0
        assert stock.quantity_reserved == 0


class TestReceiveStock:
    def test_increases_on_hand_and_logs_movement(self):
        stock = StockFactory(quantity_on_hand=5)
        movement = receive_stock(stock=stock, quantity=10, reference='po:1')

        stock.refresh_from_db()
        assert stock.quantity_on_hand == 15
        assert movement.movement_type == StockMovementType.RECEIVE
        assert movement.quantity_delta == 10
        assert movement.quantity_on_hand_after == 15
        assert movement.reference == 'po:1'

    def test_rejects_non_positive_quantity(self):
        stock = StockFactory()
        with pytest.raises(ValueError):
            receive_stock(stock=stock, quantity=0)
        with pytest.raises(ValueError):
            receive_stock(stock=stock, quantity=-1)


class TestReserveStock:
    def test_reserves_when_available(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=0)
        movement = reserve_stock(stock=stock, quantity=4, reference='order:1')

        stock.refresh_from_db()
        assert stock.quantity_reserved == 4
        assert stock.quantity_available == 6
        assert movement.movement_type == StockMovementType.RESERVE

    def test_raises_when_insufficient(self):
        stock = StockFactory(quantity_on_hand=5, quantity_reserved=3)
        with pytest.raises(InsufficientStockError):
            reserve_stock(stock=stock, quantity=3)  # only 2 available

        stock.refresh_from_db()
        assert stock.quantity_reserved == 3  # unchanged

    def test_exact_available_amount_succeeds(self):
        stock = StockFactory(quantity_on_hand=5, quantity_reserved=3)
        reserve_stock(stock=stock, quantity=2)
        stock.refresh_from_db()
        assert stock.quantity_reserved == 5
        assert stock.quantity_available == 0


class TestReleaseReservation:
    def test_releases_held_quantity(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=4)
        movement = release_reservation(stock=stock, quantity=4, reference='order:1 cancelled')

        stock.refresh_from_db()
        assert stock.quantity_reserved == 0
        assert movement.quantity_delta == -4

    def test_raises_when_releasing_more_than_reserved(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=2)
        with pytest.raises(InsufficientStockError):
            release_reservation(stock=stock, quantity=3)


class TestFulfillReservation:
    def test_fulfilling_decrements_both_counters(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=4)
        movement = fulfill_reservation(stock=stock, quantity=4, reference='order:1 shipped')

        stock.refresh_from_db()
        assert stock.quantity_on_hand == 6
        assert stock.quantity_reserved == 0
        assert movement.movement_type == StockMovementType.FULFILL

    def test_raises_when_fulfilling_more_than_reserved(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=2)
        with pytest.raises(InsufficientStockError):
            fulfill_reservation(stock=stock, quantity=3)


class TestAdjustStock:
    def test_positive_adjustment(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=0)
        movement = adjust_stock(stock=stock, delta=5, note='Found 5 extra units in stocktake.')
        stock.refresh_from_db()
        assert stock.quantity_on_hand == 15
        assert movement.quantity_delta == 5

    def test_negative_adjustment(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=0)
        adjust_stock(stock=stock, delta=-3, note='Damaged units.')
        stock.refresh_from_db()
        assert stock.quantity_on_hand == 7

    def test_cannot_drop_on_hand_below_reserved(self):
        stock = StockFactory(quantity_on_hand=10, quantity_reserved=6)
        with pytest.raises(InsufficientStockError):
            adjust_stock(stock=stock, delta=-5)  # would leave on_hand=5 < reserved=6

    def test_zero_delta_rejected(self):
        stock = StockFactory()
        with pytest.raises(ValueError):
            adjust_stock(stock=stock, delta=0)


class TestMovementAttribution:
    def test_created_by_is_recorded(self):
        stock = StockFactory(quantity_on_hand=5)
        user = UserFactory()
        movement = receive_stock(stock=stock, quantity=1, created_by=user)
        assert movement.created_by == user


class TestStockMovementAdminIsReadOnly:
    def test_no_add_change_or_delete_permission(self):
        from django.contrib.admin.sites import AdminSite

        from .admin import StockMovementAdmin
        from .models import StockMovement

        admin_instance = StockMovementAdmin(StockMovement, AdminSite())
        assert admin_instance.has_add_permission(request=None) is False
        assert admin_instance.has_change_permission(request=None) is False
        assert admin_instance.has_delete_permission(request=None) is False

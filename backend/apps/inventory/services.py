"""
Inventory mutation services. Every function here locks the relevant Stock
row with select_for_update() *inside* a transaction before reading or
changing its quantities, so two concurrent requests against the same row
(e.g. two orders reserving the last unit) serialize instead of racing —
the second caller blocks until the first commits, then sees the updated
numbers and can correctly fail with InsufficientStockError if nothing's
left. Never mutate Stock.quantity_on_hand / quantity_reserved outside this
module.
"""

from django.db import transaction

from .exceptions import InsufficientStockError
from .models import Stock, StockMovement, StockMovementType, Warehouse


def get_or_create_stock(*, warehouse, listing, variant=None):
    """Idempotent lookup/creation of the Stock row for this combination,
    at zero quantities if new. Safe to call before any of the services
    below, which will take their own lock on the row afterwards."""
    stock, _created = Stock.objects.get_or_create(
        warehouse=warehouse, listing=listing, variant=variant
    )
    return stock


def _record_movement(*, stock, movement_type, quantity_delta, reference='', note='', created_by=None):
    return StockMovement.objects.create(
        stock=stock,
        movement_type=movement_type,
        quantity_delta=quantity_delta,
        quantity_on_hand_after=stock.quantity_on_hand,
        quantity_reserved_after=stock.quantity_reserved,
        reference=reference,
        note=note,
        created_by=created_by,
    )


@transaction.atomic
def receive_stock(*, stock, quantity, reference='', note='', created_by=None):
    """New supply arriving: increases quantity_on_hand."""
    if quantity <= 0:
        raise ValueError('quantity must be positive.')

    locked = Stock.objects.select_for_update().get(pk=stock.pk)
    locked.quantity_on_hand += quantity
    locked.save(update_fields=['quantity_on_hand', 'updated_at'])

    return _record_movement(
        stock=locked,
        movement_type=StockMovementType.RECEIVE,
        quantity_delta=quantity,
        reference=reference,
        note=note,
        created_by=created_by,
    )


@transaction.atomic
def reserve_stock(*, stock, quantity, reference='', note='', created_by=None):
    """Hold stock for a pending order: increases quantity_reserved.
    Raises InsufficientStockError if fewer than `quantity` units are
    currently available (on_hand - reserved)."""
    if quantity <= 0:
        raise ValueError('quantity must be positive.')

    locked = Stock.objects.select_for_update().get(pk=stock.pk)
    available = locked.quantity_on_hand - locked.quantity_reserved
    if quantity > available:
        raise InsufficientStockError(
            f'Requested {quantity}, only {available} available on stock #{locked.pk}.'
        )

    locked.quantity_reserved += quantity
    locked.save(update_fields=['quantity_reserved', 'updated_at'])

    return _record_movement(
        stock=locked,
        movement_type=StockMovementType.RESERVE,
        quantity_delta=quantity,
        reference=reference,
        note=note,
        created_by=created_by,
    )


@transaction.atomic
def release_reservation(*, stock, quantity, reference='', note='', created_by=None):
    """Give back a hold (e.g. order cancelled): decreases quantity_reserved.
    Raises InsufficientStockError if that would go negative."""
    if quantity <= 0:
        raise ValueError('quantity must be positive.')

    locked = Stock.objects.select_for_update().get(pk=stock.pk)
    if quantity > locked.quantity_reserved:
        raise InsufficientStockError(
            f'Cannot release {quantity}; only {locked.quantity_reserved} reserved '
            f'on stock #{locked.pk}.'
        )

    locked.quantity_reserved -= quantity
    locked.save(update_fields=['quantity_reserved', 'updated_at'])

    return _record_movement(
        stock=locked,
        movement_type=StockMovementType.RELEASE,
        quantity_delta=-quantity,
        reference=reference,
        note=note,
        created_by=created_by,
    )


@transaction.atomic
def fulfill_reservation(*, stock, quantity, reference='', note='', created_by=None):
    """Ship reserved stock out: decreases both quantity_reserved and
    quantity_on_hand by the same amount. Raises InsufficientStockError if
    more than what's currently reserved is requested."""
    if quantity <= 0:
        raise ValueError('quantity must be positive.')

    locked = Stock.objects.select_for_update().get(pk=stock.pk)
    if quantity > locked.quantity_reserved:
        raise InsufficientStockError(
            f'Cannot fulfill {quantity}; only {locked.quantity_reserved} reserved '
            f'on stock #{locked.pk}.'
        )

    locked.quantity_reserved -= quantity
    locked.quantity_on_hand -= quantity
    locked.save(update_fields=['quantity_reserved', 'quantity_on_hand', 'updated_at'])

    return _record_movement(
        stock=locked,
        movement_type=StockMovementType.FULFILL,
        quantity_delta=-quantity,
        reference=reference,
        note=note,
        created_by=created_by,
    )


@transaction.atomic
def adjust_stock(*, stock, delta, reference='', note='', created_by=None):
    """Manual correction (stocktake, damage, found inventory) applied
    directly to quantity_on_hand. `delta` may be positive or negative, but
    may not take on_hand below quantity_reserved."""
    if delta == 0:
        raise ValueError('delta must be non-zero.')

    locked = Stock.objects.select_for_update().get(pk=stock.pk)
    new_on_hand = locked.quantity_on_hand + delta
    if new_on_hand < locked.quantity_reserved:
        raise InsufficientStockError(
            f'Adjustment would drop on-hand ({new_on_hand}) below reserved '
            f'({locked.quantity_reserved}) on stock #{locked.pk}.'
        )

    locked.quantity_on_hand = new_on_hand
    locked.save(update_fields=['quantity_on_hand', 'updated_at'])

    return _record_movement(
        stock=locked,
        movement_type=StockMovementType.ADJUSTMENT,
        quantity_delta=delta,
        reference=reference,
        note=note,
        created_by=created_by,
    )

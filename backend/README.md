# INT Market — Backend (Phase 1)

Django REST backend for the INT Market multi-seller marketplace. Built
alongside the existing `intash-market-web` frontend (React + Vite), in its
own `backend/` folder, as a separate service the frontend will eventually
point at. **Nothing in the frontend was touched.**

## Stack

- Django 6.1 + Django REST Framework
- PostgreSQL 16 (SQLite only ever used for quick local checks in this phase)
- SimpleJWT (access/refresh with rotation + blacklist)
- drf-spectacular (OpenAPI schema, Swagger UI, Redoc)
- pytest + pytest-django + factory_boy

## Quick start

```bash
cp .env.example .env            # edit values as needed
docker compose up --build       # postgres + backend on :8000
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py seed_roles
docker compose exec backend python manage.py seed_platform_seller
docker compose exec backend python manage.py createsuperuser
```

Without Docker (SQLite, for a quick look):

```bash
pip install -r requirements/development.txt
python manage.py migrate
python manage.py seed_roles
python manage.py seed_platform_seller
python manage.py runserver
```

- API docs: `/api/v1/docs/` (Swagger) and `/api/v1/redoc/`
- Admin: `/admin/`

## Running tests

```bash
pytest                                    # 112 tests
pytest --cov=apps --cov-report=term-missing   # 98% coverage
```

`pytest.ini` points at `config.settings.development` and uses `--reuse-db`
for speed; drop `--reuse-db` (or pass `--create-db`) after a migration
change.

## Apps

| App | Responsibility |
|---|---|
| `apps.users` | Custom `User` (phone + email), SimpleJWT auth, `/me` |
| `apps.sellers` | `Seller`, `SellerApplication` (apply→approve/reject), `SellerMember` |
| `apps.catalog` | `Category`, `Brand`, `Product`, `ProductVariant`, `ProductImage`, `ProductSpecification` — catalog metadata only, no price/stock |
| `apps.listings` | `SellerListing` — a seller's priced offer on a `Product`, with its own moderation lifecycle |
| `apps.inventory` | `Warehouse`, `Stock`, `StockMovement` + `services.py` (all writes go through `select_for_update`-locked functions) |
| `apps.commissions` | `CommissionRule` (specificity-resolved: seller+category → seller → category → global) + calculation service |
| `apps.audit` | Generic, append-only `AuditLogEntry`; `apps.sellers` and `apps.listings` log every approve/reject/suspend/reinstate through it |

Each app ships its own `factories.py` (factory_boy) and `tests.py`.

## Design decisions worth knowing

- **Product vs. SellerListing.** The same `Product` can be sold by more
  than one seller, so price, moderation status, and the seller-visible
  on/off toggle live on `SellerListing`, not on `Product`. `Product`
  itself holds only catalog metadata (name, images, specs).
- **Stock is per (warehouse, listing, variant).** All quantity changes go
  through `apps/inventory/services.py`, which locks the `Stock` row with
  `select_for_update()` before reading or writing it, so two concurrent
  reservations against the last unit serialize instead of racing. This
  matters under Postgres in production; it's not something SQLite's
  single-writer model can meaningfully stress-test, so the test suite
  covers the business rules (insufficient-stock rejection, reserved
  never exceeding on-hand) rather than true concurrency.
- **RBAC is Groups + Permissions, not a role field.** `users.seed_roles`
  seeds five groups against permissions defined in `User.Meta` (since
  most of them — `moderate_listings`, `manage_commissions`,
  `view_audit_log` — don't map to one specific model). It's safe to
  re-run after adding new permissions; missing ones just warn.
- **Commission resolution is by specificity**, not manual priority
  numbers: seller+category beats seller-only beats category-only beats
  the single global default. `CommissionRule` enforces "at most one rule
  per bucket" with partial unique constraints (DB-level) for the three
  buckets with a non-null field, and a `save()` check for the global
  default (NULL/NULL can't be expressed as a DB uniqueness condition).
- **Audit logging is generic and centralized** (`apps/audit/services.
  log_action`), keyed by Django's `ContentType` framework so it can point
  at any model. Moderation methods across `apps.sellers` and
  `apps.listings` call it directly rather than via signals, so the audit
  trail is explicit at the call site.
- **No Orders/Payments app yet.** `StockMovement.reference` and
  `CommissionRule` are deliberately designed to not require one (a free
  -text reference field, and commission calculation taking a seller/
  category/amount rather than an order object) so an orders app can be
  added later without reworking this phase.

## What's deliberately not in this phase

Per scope: **no REST endpoints beyond auth** (`register/login/refresh/
logout`, `/me`). Sellers, catalog, listings, inventory, and commissions
exist as models + admin + service functions + tests, proven correct at
that layer, but have no public API surface yet — each app has an empty
`views.py`/`urls.py` stub left by `startapp`, ready for the next phase.
No Orders, Payments, Notifications, or Reviews apps; no frontend wiring.

## Final report

**Status: all 10 planned steps complete.**

1. ✅ Scaffold — `config/settings/{base,development,production}`, Docker +
   docker-compose (Postgres), `requirements/{base,development,production}`,
   `.env.example`.
2. ✅ Users & auth — custom `User`, SimpleJWT (register/login/refresh/
   logout), `/me`.
3. ✅ RBAC — `manage.py seed_roles`, 5 groups, idempotent.
4. ✅ Sellers — `Seller`/`SellerApplication`/`SellerMember`, approve/reject,
   `manage.py seed_platform_seller`.
5. ✅ Catalog — `Category`/`Brand`/`Product`/`ProductVariant`/
   `ProductImage`/`ProductSpecification`.
6. ✅ SellerListing + moderation — draft→pending_review→approved/rejected,
   approved↔suspended.
7. ✅ Inventory — `Warehouse`/`Stock`/`StockMovement`,
   `select_for_update`-based services.
8. ✅ Commissions — `CommissionRule`, specificity-resolved calculation.
9. ✅ Audit log — generic `AuditLogEntry`, wired into sellers + listings
   moderation.
10. ✅ drf-spectacular docs (schema validates clean, 0 errors/warnings) +
    full pytest suite (112 tests, 98% coverage) + this README.

Migrations and the test suite were run and verified after every step, as
specified. `manage.py check` is clean throughout.

### Suggested next phase

Orders (cart → checkout → order, tying together `SellerListing` +
`inventory.services.reserve_stock`/`fulfill_reservation` +
`commissions.services.calculate_commission`), Payments, REST endpoints for
catalog/sellers/listings/inventory/commissions (the models and services
are ready for a thin serializer/view layer), and frontend integration.

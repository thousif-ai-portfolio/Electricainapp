# Electrician Service App — ER Diagram

```mermaid
erDiagram
    USERS {
        bigserial id PK
        varchar_100 name
        varchar_100 email UK
        varchar_255 password
        varchar_20 phone UK
        varchar_20 role "CUSTOMER / ELECTRICIAN / ADMIN"
        boolean is_active "default TRUE"
        timestamp created_at
        timestamp updated_at
    }

    CUSTOMERS {
        bigserial id PK
        bigint user_id FK "UK"
        date date_of_birth
        varchar_255 profile_image
        timestamp created_at
        timestamp updated_at
    }

    ELECTRICIANS {
        bigserial id PK
        bigint user_id FK "UK"
        int experience_years
        text about
        varchar_255 profile_image
        boolean is_approved "default FALSE"
        timestamp created_at
        timestamp updated_at
    }

    ADDRESSES {
        bigserial id PK
        bigint customer_id FK
        varchar_100 title
        varchar_255 address_line1
        varchar_255 address_line2
        varchar_255 landmark
        varchar_100 city
        varchar_100 state
        varchar_20 pincode
        boolean is_default "default FALSE"
        timestamp created_at
        timestamp updated_at
    }

    SERVICE_CATEGORIES {
        bigserial id PK
        varchar_100 category_name
        text description
        boolean is_active "default TRUE"
        timestamp created_at
        timestamp updated_at
    }

    SERVICES {
        bigserial id PK
        bigint category_id FK
        varchar_150 service_name
        text description
        numeric_10_2 base_price
        int duration_minutes
        boolean is_active "default TRUE"
        timestamp created_at
        timestamp updated_at
    }

    ELECTRICIAN_SERVICES {
        bigserial id PK
        bigint electrician_id FK
        bigint service_id FK
        numeric_10_2 price
        boolean is_active "default TRUE"
        timestamp created_at
    }

    BOOKINGS {
        bigserial id PK
        bigint customer_id FK
        bigint electrician_id FK
        bigint service_id FK
        bigint address_id FK
        timestamp booking_date
        time preferred_time
        text problem_description
        varchar_20 status "PENDING / ACCEPTED / IN_PROGRESS / COMPLETED / CANCELLED"
        numeric_10_2 total_amount
        timestamp created_at
        timestamp updated_at
    }

    BOOKING_STATUS_HISTORY {
        bigserial id PK
        bigint booking_id FK
        varchar_20 status
        timestamp changed_at
        bigint changed_by "user_id"
    }

    PAYMENTS {
        bigserial id PK
        bigint booking_id FK
        numeric_10_2 amount
        varchar_50 payment_method
        varchar_100 transaction_id
        varchar_20 payment_status "SUCCESS / FAILED / REFUNDED"
        timestamp paid_at
        timestamp created_at
    }

    REVIEWS {
        bigserial id PK
        bigint booking_id FK "UK"
        bigint customer_id FK
        bigint electrician_id FK
        int rating "1-5"
        text comment
        timestamp created_at
    }

    USERS ||--o| CUSTOMERS : "extends"
    USERS ||--o| ELECTRICIANS : "extends"
    CUSTOMERS ||--o{ ADDRESSES : has
    CUSTOMERS ||--o{ BOOKINGS : makes
    ELECTRICIANS ||--o{ BOOKINGS : fulfills
    ELECTRICIANS ||--o{ ELECTRICIAN_SERVICES : offers
    SERVICE_CATEGORIES ||--o{ SERVICES : groups
    SERVICES ||--o{ ELECTRICIAN_SERVICES : "priced via"
    SERVICES ||--o{ BOOKINGS : "booked for"
    ADDRESSES ||--o{ BOOKINGS : "used in"
    BOOKINGS ||--o{ BOOKING_STATUS_HISTORY : tracks
    BOOKINGS ||--o| PAYMENTS : "paid via"
    BOOKINGS ||--o| REVIEWS : "reviewed via"
```

## Table Notes

- `USERS` is the base auth/identity table. `CUSTOMERS` and `ELECTRICIANS` are 1:1 extension tables (`user_id` is unique) holding role-specific fields.
- `SERVICE_CATEGORIES` groups `SERVICES` (e.g. "Wiring", "Repairs", "Installation").
- `ELECTRICIAN_SERVICES` is the join table between `ELECTRICIANS` and `SERVICES` — this is where an electrician sets their own `price` for a service they offer (overrides `SERVICES.base_price`).
- `BOOKINGS` is the central table — links `CUSTOMERS`, `ELECTRICIANS`, `SERVICES`, and `ADDRESSES`.
- `BOOKING_STATUS_HISTORY` gives a full audit trail of every status change on a booking (who changed it and when), separate from the current `status` field on `BOOKINGS` itself.
- `PAYMENTS` and `REVIEWS` are 1:1 with `BOOKINGS` (one payment record, one review per booking).

## Changes from the earlier draft

This replaces the previous version of this file. Differences worth flagging:

- **Added**: `SERVICE_CATEGORIES` (services are now grouped), `BOOKING_STATUS_HISTORY` (full audit trail), electrician-specific `price` on `ELECTRICIAN_SERVICES`.
- **Dropped**: `AVAILABILITY` (electrician working hours), `BOOKING_PHOTO` (photo uploads on a booking), `COMPLAINT` (dispute tracking) — these were listed as features in [requirements.md](requirements.md) (§2.1 upload photos, §2.2 set availability, §2.3 manage complaints) but aren't represented in this schema.

If you still want photo uploads, electrician availability, and complaint tracking in v1, let me know and I'll add those three tables back in. Otherwise I'll update `requirements.md` to drop those features from scope.

# Electrician Service App — Frontend

React (Vite) frontend for the Spring Boot backend in `../backend`.

## Prerequisites

- Node.js 18+ (developed on Node 24)
- The backend running on `http://localhost:8080`
- Postgres running (see `../docker-compose.yml`)

## Setup

```bash
npm install
```

The API base URL is read from `.env`:

```
VITE_API_URL=http://localhost:8080
```

## Run (development)

```bash
npm run dev
```

Opens on **http://localhost:3000** — this port is required because the backend's
CORS config allows `http://localhost:3000` by default (set `APP_CORS_ALLOWED_ORIGINS`
to allow other origins).

## Build (production)

```bash
npm run build     # outputs to dist/
npm run preview   # serve the built files locally
```

## What's implemented

| Area | Pages |
|---|---|
| Auth | Register (Customer / Electrician), Login — JWT stored in `localStorage` |
| Catalog | Browse services, filter by category |
| Electricians | List approved electricians, average rating + reviews |
| Customer | Manage addresses, create a booking, view bookings, pay, leave a review |
| Electrician | Dashboard (accept/reject, start job, complete), edit profile, add services |
| Admin | Dashboard/stats, approve electricians, enable/disable users, catalog CRUD, all bookings, payments + refund, moderate reviews |

### Admin login

An admin account is seeded on backend startup:

- **Email:** `admin@electrician.app`
- **Password:** `admin12345`

Log in with these and you'll land on the `/admin` dashboard. The service catalog
is also seeded on startup (idempotent — it only adds services that are missing,
so it never duplicates or overwrites existing data).

### How things map to the backend

- The JWT is attached to every request by an axios interceptor (`src/api/client.js`).
  A 401/403 clears the token so the app returns to the logged-out state.
- Routes are guarded by role in `src/components/ProtectedRoute.jsx`.
- Booking status flow follows `BookingService.validateTransition`:
  `PENDING → ACCEPTED → IN_PROGRESS → COMPLETED` (reject/cancel from PENDING/ACCEPTED).

## Known limitations / notes

- **There is no `PAID` booking status** in the backend. Payment and review both
  act on a `COMPLETED` booking, and `BookingResponse` doesn't report whether a
  booking was already paid or reviewed. The "My bookings" page therefore tracks
  "paid / reviewed this session" locally and hides those actions once done; the
  backend still rejects duplicates with a clear error. If you add `paid` /
  `reviewed` flags (or a `PAID` status) to `BookingResponse`, update
  `src/pages/CustomerBookings.jsx` to read them instead.
- Payments go through a `PaymentGateway` abstraction on the backend. The default
  `MockPaymentGateway` always succeeds and generates the transaction id
  server-side. To go live, implement the interface with Razorpay/Stripe using
  your merchant keys and mark it `@Primary`.
- Catalog delete is a **soft delete** (sets `isActive=false`) so existing bookings
  that reference a service/category stay intact. Deactivated rows show greyed-out
  in the admin catalog and disappear from the public catalog.
- Disabling a user sets `isActive=false`, which blocks future logins. Hard delete
  is intentionally not offered (foreign-key integrity with bookings/payments).

# Electrician Service App — Requirements

## 1. Overview

A marketplace app connecting customers who need electrical work with electricians who perform it. Three roles: Customer, Electrician, Admin.

**Core flow:**
Customer selects a service → books an electrician → electrician accepts → work is completed → customer pays → customer reviews.

## 2. Roles & Features

### 2.1 Customer

- Register / Login (JWT-based auth)
- Browse electrical services (catalog)
- Search/select an electrician (by service, area, rating, availability)
- Choose date & time for the job
- Enter service address (or pick a saved address)
- Describe the problem (free text)
- Book a service (creates a Booking)
- Track booking status (Pending → Accepted → In Progress → Completed → Paid)
- Make payment for a completed job
- View booking history
- Leave a rating/review for the electrician

### 2.2 Electrician

- Register / Login (JWT-based auth)
- Create/edit electrician profile (name, photo, bio, experience)
- Add skills/services offered (linked to Service catalog)
- Set service area (e.g. list of pin codes / city + radius)
- View incoming booking requests
- Accept / reject a booking request
- View customer details + job details for accepted bookings
- Update job status (Accepted → In Progress → Completed)
- View completed job history
- View earnings (per job, total, by period)
- Receive and view ratings/reviews left by customers

### 2.3 Admin

- Manage customers (view, disable/enable, delete)
- Manage electricians (view, disable/enable, delete)
- Approve new electrician registrations (verification step before they can accept jobs)
- Manage services (add/edit/remove services in the catalog, set base pricing)
- Manage bookings (view all, intervene/cancel if needed)
- Manage payments (view transaction history, refunds)
- View ratings/reviews (moderate if needed)
- View dashboard/reports (bookings over time, revenue, active electricians, etc.)

## 3. Example Services (seed data for catalog)

| Service | Description |
|---|---|
| Light installation | Installing new light fixtures |
| Switch/socket repair | Repairing or replacing switches and sockets |
| Fan installation | Installing ceiling/wall fans |
| Wiring | New wiring or rewiring work |
| Home electrical inspection | Full inspection/safety check |
| Appliance repair | Repairing electrical appliances |
| Emergency electrical service | Urgent/same-day callout |

## 4. Booking Status Lifecycle

```
PENDING → ACCEPTED → IN_PROGRESS → COMPLETED → PAID
   │
   └──> REJECTED / CANCELLED (from PENDING or ACCEPTED)
```

## 5. Non-Functional Requirements (v1 scope)

- Authentication: JWT, role-based access control (CUSTOMER / ELECTRICIAN / ADMIN)
- Backend: Java 17+, Spring Boot, Spring Security, REST APIs
- Database: PostgreSQL (or MySQL)
- Frontend: React
- Testing: unit tests (JUnit), API tests (Postman/Playwright), UI automation (Playwright/Selenium)
- Deployment: Dockerized services, deployable to AWS

## 6. Out of Scope for v1

- Photo uploads on a booking (describe problem via text only for now)
- Electrician availability/working-hours scheduling (bookings accepted/rejected ad hoc for now)
- Complaint/dispute tracking
- In-app chat between customer and electrician
- Real-time GPS tracking of electrician
- Multi-language support
- Native mobile apps (web-responsive only for v1)

## 7. Open Questions

- Payment gateway choice (Stripe / Razorpay / other)?
- Pricing model: fixed per service, or electrician sets custom quote per job?
- Electrician approval process: manual admin review, or automatic with document upload?

# Electrician Service App

A marketplace connecting customers who need electrical work with electricians who do it. Three roles: Customer, Electrician, Admin.

## Stack

- **backend/** — Spring Boot (Java, Maven), PostgreSQL
- **frontend/** — Vite web app served by nginx, Playwright e2e tests
- **docs/** — [requirements](docs/requirements.md) and [ER diagram](docs/er-diagram.md)

## Run everything with Docker

```bash
docker compose up --build
```

| Service  | URL                    |
|----------|------------------------|
| Frontend | http://localhost:3000  |
| Backend  | http://localhost:8080  |
| Postgres | localhost:5432         |

See [frontend/README.md](frontend/README.md) for frontend-specific details.

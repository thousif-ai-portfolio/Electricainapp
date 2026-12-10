# Electrician Service App

[![CI](https://github.com/thousif-ai-portfolio/Electricainapp/actions/workflows/ci.yml/badge.svg)](https://github.com/thousif-ai-portfolio/Electricainapp/actions/workflows/ci.yml)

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

## Run the tests

These are the same checks CI runs on every pull request.

```bash
# Backend: unit + Testcontainers integration tests (needs Docker)
cd backend && ./mvnw -B verify

# Frontend: production build
cd frontend && npm ci && npm run build

# End-to-end: start the stack, then run Playwright
docker compose up -d --build
cd frontend && npx playwright install chromium && npm run test:e2e
```

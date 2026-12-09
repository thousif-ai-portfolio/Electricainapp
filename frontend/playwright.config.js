import { defineConfig } from '@playwright/test';

// E2E tests run against the Docker stack: frontend on :3000, backend on :8080.
// Start it first with `docker compose up -d` from the project root.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
  },
});

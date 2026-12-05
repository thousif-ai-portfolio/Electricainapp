import { test, expect } from '@playwright/test';
import { uniqueUser, register, login } from './helpers.js';

// Role-based access: the right people see the right pages, everyone else bounces.
test.describe('Role-based access', () => {

  test('anonymous visitor is sent to login for protected pages', async ({ page }) => {
    await page.goto('/my-bookings');
    await expect(page).toHaveURL(/login/);
  });

  test('customer cannot open the admin area', async ({ page }) => {
    const user = uniqueUser('noadmin');
    await register(page, user, 'CUSTOMER');

    await page.goto('/admin');
    // Bounced to home, no admin content shown.
    await expect(page).not.toHaveURL(/admin/);
    await expect(page.getByText('Pending approvals')).not.toBeVisible();
  });

  test('admin logs in and sees the dashboard', async ({ page }) => {
    // Admin credentials come from the environment — the same values the backend
    // is seeded with (APP_ADMIN_EMAIL / APP_ADMIN_PASSWORD in docker-compose.yml).
    // Never hardcode real credentials in a test file.
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@electrician.app';
    const adminPassword = process.env.ADMIN_PASSWORD || 'changeme12345';
    await login(page, adminEmail, adminPassword);
    await expect(page).toHaveURL(/admin/);
    await expect(page.getByText('Pending approvals')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Approvals' })).toBeVisible();
  });

  test('electrician sees dashboard but not customer booking nav', async ({ page }) => {
    const user = uniqueUser('elecnav');
    await register(page, user, 'ELECTRICIAN');
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByRole('navigation').getByRole('link', { name: 'My Bookings' })).not.toBeVisible();
  });
});

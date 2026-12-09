import { test, expect } from '@playwright/test';
import { uniqueUser, register, login } from './helpers.js';

test.describe('Authentication', () => {

  test('customer can register and is logged in', async ({ page }) => {
    const user = uniqueUser('reg');
    await register(page, user, 'CUSTOMER');
    await expect(page.getByRole('link', { name: user.name })).toBeVisible();
    // Customer nav link appears (exact: the home page also has a "My bookings" button)
    await expect(page.getByRole('link', { name: 'My Bookings', exact: true })).toBeVisible();
  });

  test('registered user can log out and log back in', async ({ page }) => {
    const user = uniqueUser('relog');
    await register(page, user);

    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();

    await login(page, user.email, user.password);
    await expect(page.getByRole('link', { name: user.name })).toBeVisible();
  });

  test('wrong password shows an error and stays logged out', async ({ page }) => {
    const user = uniqueUser('badpw');
    await register(page, user);
    await page.getByRole('button', { name: 'Logout' }).click();

    await login(page, user.email, 'totally-wrong-password');
    await expect(page.getByText(/Invalid email or password|Login failed/)).toBeVisible();
    await expect(page.getByRole('link', { name: user.name })).not.toBeVisible();
  });

  test('electrician lands on their dashboard-facing nav after registering', async ({ page }) => {
    const user = uniqueUser('elec');
    await register(page, user, 'ELECTRICIAN');
    await expect(page.getByRole('navigation').getByRole('link', { name: 'My Services' })).toBeVisible();
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Earnings' })).toBeVisible();
  });
});

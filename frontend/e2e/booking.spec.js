import { test, expect } from '@playwright/test';
import { uniqueUser, register } from './helpers.js';

// The full happy path: fresh customer books a service through the 3-step wizard.
test.describe('Booking wizard', () => {

  test('customer books a service end to end', async ({ page }) => {
    const user = uniqueUser('book');
    await register(page, user, 'CUSTOMER');

    // Pick the first service from the catalog.
    await page.goto('/services');
    await page.getByRole('button', { name: 'Book this service' }).first().click();

    // --- Step 1: address & contact ---
    // Fresh account -> no saved addresses -> the inline "new address" form is open.
    await page.getByLabel(/Address line 1/).fill('42 Test Street');
    await page.getByLabel(/City/).fill('Bengaluru');
    await page.getByLabel(/State/).fill('Karnataka');
    await page.getByLabel(/Pincode/).fill('560001');
    await page.getByRole('button', { name: 'Save address' }).click();
    await expect(page.getByText('Address saved ✓').first()).toBeVisible();

    // Phone & email are pre-filled from the account; set a future date.
    const future = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const dateValue = new Date(future.getTime() - future.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 16);
    await page.getByLabel(/Date & time/).fill(dateValue);

    await page.getByRole('button', { name: 'Continue to payment' }).click();

    // --- Step 2: payment method ---
    await page.getByText('Pay after service', { exact: true }).click();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();

    // --- Step 3: confirm ---
    await expect(page.getByText('Confirm your booking')).toBeVisible();
    await page.getByRole('button', { name: 'Confirm booking' }).click();

    // Confirmation page first, then My Bookings lists the new PENDING booking.
    await expect(page).toHaveURL(/booking-confirmed/);
    await expect(page.getByRole('heading', { name: 'Booking confirmed' })).toBeVisible();
    await page.getByRole('link', { name: 'All my bookings' }).click();
    await expect(page).toHaveURL(/my-bookings/);
    await expect(page.getByText('PENDING').first()).toBeVisible();
  });

  test('wizard blocks continuing without an address or date', async ({ page }) => {
    const user = uniqueUser('bookval');
    await register(page, user, 'CUSTOMER');

    await page.goto('/services');
    await page.getByRole('button', { name: 'Book this service' }).first().click();

    // Try to continue with nothing filled in.
    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await expect(page.getByText(/Please select or add an address/)).toBeVisible();
  });
});

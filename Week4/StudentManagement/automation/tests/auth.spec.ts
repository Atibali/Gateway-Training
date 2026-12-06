import { expect, test } from '@playwright/test';
import { faker } from '@faker-js/faker';

test('shows the login form', async ({ page }) => {
  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test('redirects signed-out users from the students page to login', async ({ page }) => {
  await page.goto('/students');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
});

test('shows an error for invalid login credentials', async ({ page }) => {
  const email = faker.internet.email();
  const password = faker.internet.password();

  await page.route('**/api/auth/login', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({
        success: false,
        message: 'Invalid email or password',
        statusCode: 401
      })
    })
  );
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);

  const loginRequestPromise = page.waitForRequest((request) =>
    request.url().endsWith('/api/auth/login')
  );
  await page.getByRole('button', { name: 'Login' }).click();
  const loginRequest = await loginRequestPromise;

  expect(loginRequest.postDataJSON()).toEqual({ email, password });
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
});

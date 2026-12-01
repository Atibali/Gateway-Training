import { expect, test } from '@playwright/test';

test.describe('Product Listing @regression', () => {
  test('displays the product management page and seeded products', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Product Management' }),
    ).toBeVisible();
    await expect(page.getByText('Laptop', { exact: true })).toBeVisible();
    await expect(page.getByText('Mouse', { exact: true })).toBeVisible();
  });

  test('shows a loading state before product data resolves', async ({ page }) => {
    await page.route('**/api/products', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      await route.continue();
    });

    await page.goto('/');

    await expect(page.getByText('Loading products...')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Product Management' })).toBeVisible();
  });
});

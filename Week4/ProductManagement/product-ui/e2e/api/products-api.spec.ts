import { APIRequestContext, expect, test } from '@playwright/test';
import { generateProductName } from '../utils/test-data';

const apiUrl = 'http://localhost:5186';
const readerHeaders = { Authorization: 'Bearer test-reader-key' };
const writerHeaders = { Authorization: 'Bearer test-writer-key' };

async function createProduct(request: APIRequestContext, name: string) {
  return request.post(`${apiUrl}/api/products`, {
    headers: writerHeaders,
    data: { name, price: 1200, stock: 7 },
  });
}

async function deleteProduct(request: APIRequestContext, id: number) {
  await request.delete(`${apiUrl}/api/products/${id}`, {
    headers: writerHeaders,
  });
}

test.describe('Products API @regression', () => {
  test('lists products', async ({ request }) => {
    const response = await request.get(`${apiUrl}/api/products`, {
      headers: readerHeaders,
    });

    expect(response.ok()).toBeTruthy();
    const products = await response.json();
    expect(products).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Laptop' }),
      ]),
    );
  });

  test('creates a product', async ({ request }) => {
    const name = generateProductName();
    const response = await createProduct(request, name);

    expect(response.status()).toBe(201);
    const product = await response.json();

    try {
      expect(product).toEqual(
        expect.objectContaining({
          name,
          price: 1200,
          stock: 7,
        }),
      );
    } finally {
      await deleteProduct(request, product.id);
    }
  });

  test('updates a product', async ({ request }) => {
    const name = generateProductName('Update');
    const createResponse = await createProduct(request, name);
    expect(createResponse.status()).toBe(201);
    const created = await createResponse.json();

    try {
      const updatedName = `${name}-Edited`;
      const response = await request.put(`${apiUrl}/api/products/${created.id}`, {
        headers: writerHeaders,
        data: { name: updatedName, price: 1800, stock: 12 },
      });

      expect(response.ok()).toBeTruthy();
      await expect(response.json()).resolves.toEqual(
        expect.objectContaining({
          id: created.id,
          name: updatedName,
          price: 1800,
          stock: 12,
        }),
      );
    } finally {
      await deleteProduct(request, created.id);
    }
  });

  test('deletes a product', async ({ request }) => {
    const name = generateProductName('Delete');
    const createResponse = await createProduct(request, name);
    expect(createResponse.status()).toBe(201);
    const created = await createResponse.json();

    const deleteResponse = await request.delete(`${apiUrl}/api/products/${created.id}`, {
      headers: writerHeaders,
    });

    expect(deleteResponse.status()).toBe(204);

    const getResponse = await request.get(`${apiUrl}/api/products/${created.id}`, {
      headers: readerHeaders,
    });
    expect(getResponse.status()).toBe(404);
  });

  test('rejects invalid product values', async ({ request }) => {
    const response = await request.post(`${apiUrl}/api/products`, {
      headers: writerHeaders,
      data: { name: '', price: 0, stock: -1 },
    });

    expect(response.status()).toBe(400);
  });
});

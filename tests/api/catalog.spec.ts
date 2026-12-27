import { test, expect } from '@playwright/test';

test('health check reports demo service availability', { tag: '@smoke' }, async ({ request }) => {
  const result=await request.get('/api/health');
  expect(result.status()).toBe(200);
  expect(await result.json()).toEqual({status:'ok'});
});
test('catalog provides unique IDs and integer prices in cents', async ({ request }) => {
  const result=await request.get('/api/products');
  expect(result.status()).toBe(200);
  const body=await result.json();
  expect(body.currency).toBe('USD');
  expect(body.count).toBe(6);
  expect(body.products).toHaveLength(6);
  expect(new Set(body.products.map((p:{id:string})=>p.id)).size).toBe(6);
  for(const product of body.products) {
    expect(product.name).toEqual(expect.any(String));
    expect(Number.isInteger(product.price)).toBe(true);
    expect(product.price).toBeGreaterThan(0);
  }
});
test('catalog search returns only matching products', async ({ request }) => {
  const result=await request.get('/api/products?q=KEYBOARD');
  expect(result.status()).toBe(200);
  expect(await result.json()).toMatchObject({ count:1, products:[{ id:'key-01', name:'Mechanical keyboard', price:8900 }] });
});
test('unknown endpoint returns 404', async ({request}) => {
  const result=await request.get('/api/nonexistent');
  expect(result.status()).toBe(404);
});

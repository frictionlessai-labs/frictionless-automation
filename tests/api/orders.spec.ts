import { test, expect } from '@playwright/test';

const valid = { name: 'Demo Buyer', email: 'buyer@example.test', items: [{ id: 'key-01', quantity: 2 }, { id: 'mou-02', quantity: 1 }] };
test('server computes prices from catalog instead of trusting client totals', { tag: '@smoke' }, async ({ request }) => {
  const response = await request.post('/api/orders', { data: { ...valid, subtotal: 1 } });
  expect(response.status()).toBe(201);
  expect(await response.json()).toMatchObject({
    subtotal: 21700, currency: 'USD', status: 'simulated', orderId: expect.stringMatching(/^DEMO-[0-9A-F]{8}$/)
  });
});

for (const [title, body, expected] of [
  ['empty order', { ...valid, items: [] }, 'A non-empty cart is required.'],
  ['unknown product', { ...valid, items: [{id:'unknown',quantity:1}] }, 'Invalid or duplicate product.'],
  ['duplicate products', { ...valid, items: [{id:'key-01',quantity:1},{id:'key-01',quantity:2}] }, 'Invalid or duplicate product.'],
  ['zero quantity', { ...valid, items: [{id:'key-01',quantity:0}] }, 'Quantity must be an integer from 1 to 5.'],
  ['quantity above maximum', { ...valid, items: [{id:'key-01',quantity:6}] }, 'Quantity must be an integer from 1 to 5.'],
  ['fractional quantity', { ...valid, items: [{id:'key-01',quantity:1.5}] }, 'Quantity must be an integer from 1 to 5.'],
  ['invalid email', { ...valid, email: 'invalid' }, 'A valid email is required.'],
  ['whitespace name', { ...valid, name: '   ' }, 'A valid name is required.'],
] as const) {
  test(`rejects ${title}`, async ({ request }) => {
    const response = await request.post('/api/orders', { data: body });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({error:expected});
  });
}
test('malformed JSON returns a client error', async ({ request }) => {
  const response = await request.post('/api/orders', {headers:{'Content-Type':'application/json'}, data:Buffer.from('{broken')});
  expect(response.status()).toBe(400);
  expect(await response.json()).toEqual({error:'Malformed JSON.'});
});
test('non-JSON order requests are rejected', async ({ request }) => {
  const response = await request.post('/api/orders', {headers:{'Content-Type':'text/plain'}, data:'abc'});
  expect(response.status()).toBe(415);
});

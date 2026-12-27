import { test, expect } from '../../framework/fixtures/test';

test('valid checkout creates a simulated order and clears the cart', { tag: '@smoke' }, async ({ store }) => {
  await store.add('USB-C hub');
  await store.customer();
  const response = store.page.waitForResponse(res => res.url().endsWith('/api/orders') && res.request().method() === 'POST');
  await store.placeOrder.click();
  const order = await response;
  expect(order.status()).toBe(201);
  expect(await order.json()).toMatchObject({status:'simulated',subtotal:5900,currency:'USD'});
  await expect(store.confirmation).toContainText(/Demo order confirmed: DEMO-[A-F0-9]{8}/);
  await expect(store.confirmation).toContainText('No payment was processed.');
  await expect(store.cartCount).toHaveText('0');
  await expect(store.placeOrder).toBeHidden();
});

test('invalid email blocks checkout and preserves cart', async ({ store }) => {
  await store.add('Desk mat');
  await store.customer('Demo Buyer', 'invalid-email');
  await store.placeOrder.click();
  await expect(store.email).toBeFocused();
  expect(await store.email.evaluate(node => (node as HTMLInputElement).validity.typeMismatch)).toBe(true);
  await expect(store.confirmation).toBeEmpty();
  await expect(store.cartCount).toHaveText('1');
});

test('failed order request shows accessible error and retains cart for retry', async ({ store }) => {
  // Only the local demo endpoint is intercepted. No production requests are involved.
  await store.page.route('**/api/orders', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({error:'Demo service temporarily unavailable.'}) }));
  await store.add('Laptop stand');
  await store.customer();
  await store.placeOrder.click();
  await expect(store.page.locator('#order-error')).toHaveText('Demo service temporarily unavailable.');
  await expect(store.cartCount).toHaveText('1');
  await expect(store.placeOrder).toBeEnabled();
  await store.page.unroute('**/api/orders');
  await store.placeOrder.click();
  await expect(store.confirmation).toContainText('Demo order confirmed:');
});

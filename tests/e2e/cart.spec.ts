import { test, expect } from '../../framework/fixtures/test';

test('add two products, update quantity, recalculate and remove', { tag: '@smoke' }, async ({ store }) => {
  await test.step('Add products', async () => {
    await store.add('Mechanical keyboard');
    await store.add('Wireless mouse');
    await expect(store.cartCount).toHaveText('2');
    await expect(store.subtotal).toHaveText('$128.00');
  });
  await test.step('Update keyboard quantity', async () => {
    await store.quantity('Mechanical keyboard', 2);
    await expect(store.cartCount).toHaveText('3');
    await expect(store.subtotal).toHaveText('$217.00');
  });
  await test.step('Remove the mouse', async () => {
    await store.remove('Wireless mouse');
    await expect(store.cartItems.getByText('Wireless mouse')).toHaveCount(0);
    await expect(store.subtotal).toHaveText('$178.00');
  });
});

test('removing final item hides checkout and restores empty state', async ({ store }) => {
  await store.add('Desk mat');
  await store.remove('Desk mat');
  await expect(store.cartCount).toHaveText('0');
  await expect(store.subtotal).toHaveText('$0.00');
  await expect(store.page.getByText('Your cart is empty.')).toBeVisible();
  await expect(store.placeOrder).toBeHidden();
});

test('adding the same item respects maximum quantity', async ({ store }) => {
  for (let i = 0; i < 6; i++) await store.add('Braided cable');
  await expect(store.cartCount).toHaveText('5');
  await expect(store.subtotal).toHaveText('$75.00');
  await expect(store.page.locator('#cart-status')).toHaveText('Maximum quantity reached.');
});

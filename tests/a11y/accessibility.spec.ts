import { test, expect } from '../../framework/fixtures/test';

test('automated accessibility scan: initial catalog', async ({ store, accessibility }, testInfo) => {
  await expect(store.count).toHaveText('6 products');
  const results = await accessibility().analyze();
  await testInfo.attach('axe-results', { body: JSON.stringify(results, null, 2), contentType:'application/json' });
  expect(results.violations, JSON.stringify(results.violations.map(v=>({ id:v.id, impact:v.impact, nodes:v.nodes.map(n=>n.target) })),null,2)).toEqual([]);
});

test('automated accessibility scan: populated checkout', async ({ store, accessibility }, testInfo) => {
  await store.add('USB-C hub');
  await expect(store.placeOrder).toBeVisible();
  const results = await accessibility().analyze();
  await testInfo.attach('axe-results', { body: JSON.stringify(results,null,2),contentType:'application/json' });
  expect(results.violations).toEqual([]);
});

test('keyboard skip link reaches main content', async ({ store }) => {
  await store.page.keyboard.press('Tab');
  const skip = store.page.getByRole('link', {name:'Skip to main content'});
  await expect(skip).toBeFocused();
  await store.page.keyboard.press('Enter');
  await expect(store.page.getByRole('main')).toBeFocused();
});

test('keyboard-only navigation reaches product action and updates cart', async ({ store }) => {
  const add = store.page.getByRole('button', { name:'Add to cart: Mechanical keyboard' });
  // Navigate with real Tab presses; no programmatic focus or click.
  for (let i = 0; i < 15; i++) {
    await store.page.keyboard.press('Tab');
    if (await add.evaluate(el => document.activeElement === el)) break;
  }
  await expect(add).toBeFocused();
  await store.page.keyboard.press('Enter');
  await expect(store.cartCount).toHaveText('1');
  await expect(store.page.locator('#cart-status')).toHaveText('Mechanical keyboard added to cart.');
});

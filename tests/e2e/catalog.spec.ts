import { test, expect } from '../../framework/fixtures/test';

test('catalog renders all products and valid prices', { tag: '@smoke' }, async ({ store }) => {
  await expect(store.page.getByRole('article')).toHaveCount(6);
  await expect(store.product('Mechanical keyboard')).toContainText('$89.00');
  await expect(store.product('Wireless mouse')).toContainText('$39.00');
});

test('search is case-insensitive and can match a category', async ({ store }) => {
  await store.search.fill('KEYBOARD');
  await expect(store.count).toHaveText('1 product');
  await expect(store.product('Mechanical keyboard')).toBeVisible();
  await expect(store.page.getByRole('article')).toHaveCount(1);
  await store.search.fill('connectivity');
  await expect(store.count).toHaveText('2 products');
  await expect(store.product('USB-C hub')).toBeVisible();
  await expect(store.product('Braided cable')).toBeVisible();
});

test('empty search results recover when search is cleared', async ({ store }) => {
  await store.search.fill('nonexistent-product');
  await expect(store.count).toHaveText('0 products');
  await expect(store.page.getByText('No products match your search.')).toBeVisible();
  await store.search.clear();
  await expect(store.count).toHaveText('6 products');
});

test('page remains within viewport without horizontal overflow', async ({ store }) => {
  const dimensions = await store.page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
});

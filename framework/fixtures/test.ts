import { test as base, expect } from '@playwright/test';
import { StorePage } from '../pages/store.page';
import AxeBuilder from '@axe-core/playwright';

export const test = base.extend<{
  store: StorePage;
  accessibility: () => AxeBuilder;
}>({
  store: async ({ page }, use) => {
    const store = new StorePage(page);
    await store.open();
    await use(store);
  },
  accessibility: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']));
  }
});
export { expect };

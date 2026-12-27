import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

export class StorePage {
  readonly page: Page;
  readonly search: Locator;
  readonly count: Locator;
  readonly subtotal: Locator;
  readonly cartCount: Locator;
  readonly cartItems: Locator;
  readonly name: Locator;
  readonly email: Locator;
  readonly placeOrder: Locator;
  readonly confirmation: Locator;

  constructor(page: Page) {
    this.page = page;
    this.search = page.getByRole('searchbox', { name: 'Search products' });
    this.count = page.locator('#product-count');
    this.subtotal = page.locator('#subtotal');
    this.cartCount = page.locator('#cart-count');
    this.cartItems = page.getByRole('list', { name: 'Cart items' });
    this.name = page.getByRole('textbox', { name: 'Full name' });
    this.email = page.getByRole('textbox', { name: 'Email', exact: true });
    this.placeOrder = page.getByRole('button', { name: 'Place demo order' });
    this.confirmation = page.locator('#confirmation');
  }

  async open() {
    await this.page.goto('/');
    await expect(this.count).toHaveText('6 products');
  }
  product(name: string) { return this.page.getByRole('article', { name, exact: true }); }
  async add(name: string) { await this.product(name).getByRole('button', { name: `Add to cart: ${name}` }).click(); }
  async quantity(name: string, quantity: number) { await this.page.getByRole('combobox', { name: `Quantity for ${name}` }).selectOption(String(quantity)); }
  async remove(name: string) { await this.page.getByRole('button', { name: `Remove ${name}` }).click(); }
  async customer(name = 'Demo Buyer', email = 'buyer@example.test') {
    await this.name.fill(name);
    await this.email.fill(email);
  }
}

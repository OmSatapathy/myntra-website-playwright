import { Page, Locator, expect } from '@playwright/test';

export class SearchResultsPage {
  readonly products: Locator;
  readonly heading: Locator;
  readonly itemCount: Locator;
  readonly nextPageLink: Locator;

  constructor(private page: Page) {
    this.products = page.locator('li.product-base');
    this.heading = page.locator('h1.title-title');
    this.itemCount = page.locator('.title-count');
    this.nextPageLink = page.locator('li.pagination-next');
  }
  async expectResults() {
    await expect(this.products.first()).toBeVisible({ timeout: 20_000 });
  }
  async productNames(): Promise<string[]> {
    return this.products.locator('.product-product').allInnerTexts();
  }
  async brandNames(): Promise<string[]> {
    return this.products.locator('.product-brand').allInnerTexts();
  }
  /** Selling price of each product: discounted price if present, else the first "Rs. N" in the price block. */
  async discountedPrices(): Promise<number[]> {
    const blocks = await this.products.locator('.product-price').allInnerTexts();
    return blocks
      .map((t) => t.match(/Rs\.\s*(\d[\d,]*)/)?.[1])
      .filter((n): n is string => !!n)
      .map((n) => parseInt(n.replace(/,/g, ''), 10));
  }
  async openFirstProduct() {
    return this.openProductAt(0);
  }
  async openProductAt(index: number) {
    const [popup] = await Promise.all([
      this.page.context().waitForEvent('page'),
      this.products.nth(index).click(),
    ]);
    await popup.waitForLoadState('domcontentloaded');
    return popup;
  }
}

import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
  readonly items: Locator;
  readonly removeButtons: Locator;
  readonly priceDetails: Locator;
  readonly placeOrderBtn: Locator;
  readonly emptyMessage: Locator;
  readonly totalAmount: Locator;

  constructor(readonly page: Page) {
    this.items = page.locator('.itemContainer-base-item');
    this.removeButtons = page.locator('.itemContainer-base-closeIcon, .itemContainer-base-remove');
    this.priceDetails = page.locator('.priceBlock-base-container, .priceDetail-base-container').first();
    this.placeOrderBtn = page.getByText(/place order/i).first();
    this.totalAmount = page.locator('.priceDetail-base-total');
    this.emptyMessage = page.getByText(/hey, it feels so light|bag is empty/i).first();
  }
  async open() {
    await this.page.goto('/checkout/cart', { waitUntil: 'domcontentloaded' });
  }
  async removeFirstItem() {
    await this.removeButtons.first().click();
    // confirmation dialog
    await this.page.getByText(/^remove$/i).last().click();
  }
}

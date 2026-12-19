import { Page, Locator, expect } from '@playwright/test';

export class ProductPage {
  readonly title: Locator;
  readonly price: Locator;
  readonly addToBagBtn: Locator;
  readonly goToBagLink: Locator;
  readonly availableSizes: Locator;
  readonly mrp: Locator;
  readonly discount: Locator;
  readonly images: Locator;
  readonly pincodeInput: Locator;
  readonly wishlistBtn: Locator;
  readonly detailsSection: Locator;

  constructor(readonly page: Page) {
    this.title = page.locator('h1.pdp-title');
    this.price = page.locator('.pdp-price strong').first();
    this.addToBagBtn = page.getByText(/add to bag/i).first();
    this.goToBagLink = page.getByText(/go to bag/i).first();
    this.mrp = page.locator('.pdp-mrp s').first();
    this.discount = page.locator('.pdp-discount').first();
    this.images = page.locator('.image-grid-image');
    this.pincodeInput = page.locator('input.pincode-code');
    this.wishlistBtn = page.locator('.pdp-add-to-wishlist').first();
    this.detailsSection = page.locator('.pdp-productDescriptorsContainer').first();
    this.availableSizes = page.locator('.size-buttons-unified-size:not(.size-buttons-size-button-disabled)');
  }
  async expectLoaded() {
    await expect(this.title).toBeVisible({ timeout: 20_000 });
  }
  async addToBag() {
    await this.availableSizes.first().click();
    await this.addToBagBtn.click();
    await expect(this.goToBagLink).toBeVisible({ timeout: 15_000 });
  }
  async brandName() {
    return (await this.page.locator('.pdp-title').first().innerText()).trim();
  }
}

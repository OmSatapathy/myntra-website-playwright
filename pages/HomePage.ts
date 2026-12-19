import { Page, Locator, expect } from '@playwright/test';

export class HomePage {
  readonly searchBox: Locator;
  constructor(private page: Page) {
    this.searchBox = page.locator('input.desktop-searchBar');
  }
  async open() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(this.searchBox).toBeVisible();
  }
  async search(term: string) {
    await this.searchBox.fill(term);
    await this.searchBox.press('Enter');
    await this.page.waitForURL(/myntra\.com\/.+/);
  }
  async goToCategory(name: 'Men' | 'Women' | 'Kids' | 'Home' | 'Beauty') {
    await this.page.locator('.desktop-navLink').getByText(name, { exact: true }).first().click();
  }
}

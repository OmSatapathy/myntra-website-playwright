import { Page, Locator, expect } from '@playwright/test';

export class HomePage {
  readonly searchBox: Locator;
  constructor(private page: Page) {
    this.searchBox = page.locator('input.desktop-searchBar');
  }
  async open() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    try {
      await this.searchBox.waitFor({ state: 'visible', timeout: 15_000 });
    } catch {
      // Say what was served instead, so a bot-protection block is obvious in CI logs
      const title = await this.page.title().catch(() => '');
      const body = (await this.page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
      throw new Error(
        `Myntra home page did not render the search bar (possible bot-protection block).\n` +
          `URL: ${this.page.url()}\nTitle: "${title}"\nBody: "${body}"`,
      );
    }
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

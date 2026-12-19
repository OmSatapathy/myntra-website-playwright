import { Page, Locator } from '@playwright/test';

/** Left-hand filter panel + sort dropdown on listing pages. */
export class FiltersComponent {
  readonly brandOptions: Locator;
  readonly sortDropdown: Locator;
  readonly sortOptions: Locator;
  readonly clearAllLink: Locator;

  constructor(private page: Page) {
    this.brandOptions = page.locator('.brand-container li label');
    this.sortDropdown = page.locator('.sort-sortBy');
    this.sortOptions = page.locator('.sort-list label');
    this.clearAllLink = page.getByText(/clear all/i).first();
  }

  /** Ticks the Nth brand checkbox and returns the brand name (e.g. "Roadster"). */
  async selectBrandAt(index = 0): Promise<string> {
    const option = this.brandOptions.nth(index);
    const name = await option.locator('input').getAttribute('value');
    await option.click();
    return name!;
  }

  async sortBy(option: string | RegExp) {
    await this.sortDropdown.hover();
    await this.sortOptions.filter({ hasText: option }).first().click();
  }

  async clearAll() {
    await this.clearAllLink.click();
  }
}

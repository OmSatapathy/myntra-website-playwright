/**
 * Layer 1 – PAGE OBJECT fixtures.
 * Each fixture just builds a page object around Playwright's `page`.
 * No navigation or test data here, so they are cheap and safe to request anywhere.
 */
import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { FiltersComponent } from '../pages/FiltersComponent';
import { CartPage } from '../pages/CartPage';

type PageFixtures = {
  homePage: HomePage;
  resultsPage: SearchResultsPage;
  filters: FiltersComponent;
  cartPage: CartPage;
};

export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  resultsPage: async ({ page }, use) => use(new SearchResultsPage(page)),
  filters: async ({ page }, use) => use(new FiltersComponent(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
});

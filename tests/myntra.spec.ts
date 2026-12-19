import { test, expect } from '../fixtures';

test.describe('Home & search', () => {
  test('home page loads', async ({ page, homePage }) => {
    await homePage.open();
    await expect(page).toHaveTitle(/Myntra/i);
    await expect(homePage.searchBox).toBeVisible();
  });

  test.describe('running shoes', () => {
    test.use({ searchTerm: 'running shoes' });
    test('search shows relevant products', async ({ resultsFor }) => {
      expect(await resultsFor.products.count()).toBeGreaterThan(5);
    });
  });
});

test.describe('Product page', () => {
  test('shows size selector and add to bag', async ({ productPage }) => {
    await expect(productPage.availableSizes.first()).toBeVisible();
    await expect(productPage.addToBagBtn).toBeVisible();
  });

  test('add product to bag', async ({ productPage }) => {
    await productPage.addToBag();
  });
});

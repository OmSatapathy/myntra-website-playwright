import { test, expect } from '../fixtures';

test.describe('Filters & sorting', () => {
  test.use({ searchTerm: 'shoes' });

  test('brand filter only returns that brand', async ({ resultsFor, filters, page }) => {
    const brand = await filters.selectBrandAt(0);
    await expect
      .poll(async () => {
        const brands = await resultsFor.brandNames();
        return brands.length > 0 && brands.every((b) => b.toLowerCase() === brand.toLowerCase());
      }, { timeout: 20_000 })
      .toBe(true);
    await expect(page).toHaveURL(new RegExp(brand.replace(/\W+/g, '.*'), 'i'));
  });

  test('sort by price low to high orders results ascending', async ({ resultsFor, filters }) => {
    await filters.sortBy(/low to high/i);
    await expect
      .poll(async () => {
        const prices = await resultsFor.discountedPrices();
        return prices.length > 5 && prices.every((p, i) => i === 0 || p >= prices[i - 1]);
      }, { timeout: 20_000 })
      .toBe(true);
  });

  test('sort by price high to low orders results descending', async ({ resultsFor, filters }) => {
    await filters.sortBy(/high to low/i);
    await expect
      .poll(async () => {
        const prices = await resultsFor.discountedPrices();
        return prices.length > 5 && prices.every((p, i) => i === 0 || p <= prices[i - 1]);
      }, { timeout: 20_000 })
      .toBe(true);
  });

  test('clear all removes the applied brand filter', async ({ resultsFor, filters, page }) => {
    const brand = await filters.selectBrandAt(0);
    await expect(page).toHaveURL(new RegExp(brand.replace(/\W+/g, '.*'), 'i'));
    await filters.clearAll();
    await expect(page).not.toHaveURL(new RegExp(brand.replace(/\W+/g, '.*'), 'i'));
  });
});

test.describe('More filters & listing', () => {
  test.use({ searchTerm: 'shoes' });

  test('gender filter narrows results via the URL', async ({ resultsFor, page }) => {
    await page.locator('label.common-customRadio').filter({ hasText: /^Men$/ }).click();
    await expect(page).toHaveURL(/gender/i, { timeout: 20_000 });
    await expect(resultsFor.products.first()).toBeVisible();
  });

  test('better discount sort keeps results visible', async ({ resultsFor, filters, page }) => {
    await filters.sortBy(/better discount/i);
    await expect(page).toHaveURL(/sort=discount/i, { timeout: 20_000 });
    await expect(resultsFor.products.first()).toBeVisible();
  });

  test('pagination goes to page 2', async ({ resultsFor, page }) => {
    await resultsFor.nextPageLink.click();
    // listing is a SPA: the URL stays the same, the pager text changes
    await expect(page.locator('.pagination-paginationMeta').first()).toContainText(/Page 2 of/);
    await expect(resultsFor.products.first()).toBeVisible();
  });
});

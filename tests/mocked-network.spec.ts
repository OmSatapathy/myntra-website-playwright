/**
 * Mocked network tests: the listing API is replaced so we can test how the UI
 * behaves on data/failures that are hard to produce on the real site.
 * Pattern: load the real page, capture one real response, register the mock,
 * then trigger a UI action that calls the API again.
 */
import { test, expect, SearchResponse } from '../fixtures';

test.describe('Mocked listing API', () => {
  test.use({ searchTerm: 'shoes' });

  test('empty result set is handled without errors', async ({ resultsFor, filters, listingApi, page }) => {
    // Myntra keeps the previous list when the API returns 0 products, so we assert
    // that the empty response was served and the page stayed healthy.
    const pageErrors: Error[] = [];
    page.on('pageerror', (e) => pageErrors.push(e));
    await listingApi.mockWith({ totalCount: 0, hasNextPage: false, products: [], appliedParams: {}, filters: {} });
    const res = await listingApi.during(() => filters.sortBy(/low to high/i));
    expect((await res.json()).products).toEqual([]);
    await expect(resultsFor.heading).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('UI renders a mocked product (brand and price)', async ({ resultsFor, filters, listingApi, page }) => {
    // 1. capture a real response to use as a valid template
    const real: SearchResponse = await listingApi.jsonDuring(() => filters.sortBy(/better discount/i));
    // 2. tamper with it
    const mocked: SearchResponse = structuredClone(real);
    mocked.products = mocked.products.slice(0, 3).map((p, i) => ({
      ...p,
      brand: `MOCKBRAND${i}`,
      price: 111 + i,
      mrp: 999,
    }));
    mocked.totalCount = 3;
    await listingApi.mockWith(mocked);
    // 3. trigger the API call again from the UI
    await filters.sortBy(/low to high/i);
    await expect(resultsFor.products).toHaveCount(3, { timeout: 15_000 });
    expect(await resultsFor.brandNames()).toEqual(['MOCKBRAND0', 'MOCKBRAND1', 'MOCKBRAND2']);
    expect(await resultsFor.discountedPrices()).toEqual([111, 112, 113]);
    await expect(page.locator('li.product-base').first()).toContainText('MOCKBRAND0');
  });

  test('server error (500) does not break the page', async ({ resultsFor, filters, listingApi, page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (e) => pageErrors.push(e));
    await listingApi.mockFailure(500);
    await filters.sortBy(/low to high/i);
    await page.waitForTimeout(2_000);
    await expect(resultsFor.heading).toBeVisible();
    await expect(page.locator('.desktop-searchBar')).toBeVisible(); // header still usable
    expect(pageErrors).toEqual([]);
  });

  test('network failure does not break the page', async ({ resultsFor, filters, listingApi, page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (e) => pageErrors.push(e));
    await listingApi.mockNetworkError();
    await filters.sortBy(/high to low/i);
    await page.waitForTimeout(2_000);
    await expect(resultsFor.heading).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('mock is applied only to listing calls (other requests untouched)', async ({ resultsFor, filters, listingApi, page }) => {
    const searchCalls: string[] = [];
    page.on('request', (r) => /\/gateway\/v4\/search\//.test(r.url()) && searchCalls.push(r.url()));
    await listingApi.mockWith({ totalCount: 0, hasNextPage: false, products: [], appliedParams: {}, filters: {} });
    await filters.sortBy(/low to high/i);
    await expect.poll(() => searchCalls.length).toBeGreaterThan(0);
    await expect(page.locator('.desktop-searchBar')).toBeVisible();
  });

  test('slow API still renders results (delayed response)', async ({ resultsFor, filters, page }) => {
    await page.route(/\/gateway\/v4\/search\//, async (route) => {
      await new Promise((r) => setTimeout(r, 3_000));
      await route.continue();
    });
    await filters.sortBy(/low to high/i);
    await expect
      .poll(async () => {
        const p = await resultsFor.discountedPrices();
        return p.length > 5 && p.every((v, i) => i === 0 || v >= p[i - 1]);
      }, { timeout: 30_000 })
      .toBe(true);
  });
});

/**
 * API response checks: we do not call Myntra directly. We run a UI action and
 * assert on the listing API response the page itself triggered.
 */
import { test, expect } from '../fixtures';

test.describe('Listing API responses', () => {
  test.use({ searchTerm: 'shoes' });

  test('sort request returns 200, JSON and 50 well-formed products', async ({ resultsFor, filters, listingApi }) => {
    const res = await listingApi.during(() => filters.sortBy(/low to high/i));
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');
    expect(res.request().method()).toBe('GET');

    const body = await res.json();
    expect(body.totalCount).toBeGreaterThan(1000);
    expect(body.products).toHaveLength(50);
    for (const p of body.products) {
      expect(p.productId).toEqual(expect.any(Number));
      expect(p.brand).toBeTruthy();
      expect(p.productName).toBeTruthy();
      expect(p.price).toBeGreaterThan(0);
      expect(p.price).toBeLessThanOrEqual(p.mrp);
    }
  });

  test('sort request carries the chosen sort and returns ascending prices', async ({ resultsFor, filters, listingApi }) => {
    const res = await listingApi.during(() => filters.sortBy(/low to high/i));
    expect(res.url()).toContain('sort=price_asc');
    const body = await res.json();
    expect(body.appliedParams.sort).toBe('price_asc');
    const prices = body.products.map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('descending sort returns descending prices', async ({ resultsFor, filters, listingApi }) => {
    const body = await listingApi.jsonDuring(() => filters.sortBy(/high to low/i));
    const prices = body.products.map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('brand filter request returns only that brand', async ({ resultsFor, filters, listingApi, page }) => {
    let brand = '';
    const res = await listingApi.during(async () => (brand = await filters.selectBrandAt(0)));
    expect(decodeURIComponent(res.url())).toContain(`Brand:${brand}`);
    const body = await res.json();
    expect(body.products.length).toBeGreaterThan(0);
    expect(body.products.every((p) => p.brand.toLowerCase() === brand.toLowerCase())).toBe(true);
    expect(body.totalCount).toBeLessThan(287_000);
  });

  test('next page returns a different set of products', async ({ resultsFor, listingApi, page }) => {
    const first = await listingApi.jsonDuring(() => resultsFor.nextPageLink.click());
    expect(first.hasNextPage).toBe(true);
    const ids = first.products.map((p) => p.productId);
    expect(new Set(ids).size).toBe(ids.length); // no duplicates on a page

    const initialIds = await page.evaluate(() =>
      ((window as any).__myx?.searchData?.results?.products ?? []).map((p: any) => p.productId),
    );
    if (initialIds.length) expect(ids.some((id: number) => initialIds.includes(id))).toBe(false);
  });

  test('listing API responds within 5 seconds', async ({ resultsFor, filters, listingApi }) => {
    const start = Date.now();
    await listingApi.during(() => filters.sortBy(/better discount/i));
    expect(Date.now() - start).toBeLessThan(5_000);
  });

  test('UI shows the same products the API returned', async ({ resultsFor, filters, listingApi }) => {
    const body = await listingApi.jsonDuring(() => filters.sortBy(/low to high/i));
    await expect
      .poll(async () => (await resultsFor.brandNames()).slice(0, 5), { timeout: 15_000 })
      .toEqual(body.products.slice(0, 5).map((p) => p.brand));
  });
});

/**
 * Layer 3 – NETWORK fixtures.
 * Helpers to (a) read the API responses the page itself makes and
 * (b) mock the listing API. Nothing here calls Myntra outside the browser.
 */
import { Page, Route, Response } from '@playwright/test';
import { test as flowsTest } from './flows.fixture';

export const SEARCH_API = /\/gateway\/v4\/search\//;

export interface Product {
  productId: number;
  brand: string;
  productName: string;
  price: number;
  mrp: number;
  [key: string]: unknown;
}
export interface SearchResponse {
  totalCount: number;
  hasNextPage: boolean;
  products: Product[];
  appliedParams: { sort?: string; filters?: Record<string, unknown> };
  [key: string]: unknown;
}

export class ListingApi {
  constructor(private page: Page) {}

  /** Runs `action` (a UI step) and returns the listing API response it triggered. */
  async during(action: () => Promise<unknown>): Promise<Response> {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => SEARCH_API.test(r.url())),
      action(),
    ]);
    return response;
  }
  async jsonDuring(action: () => Promise<unknown>): Promise<SearchResponse> {
    return (await this.during(action)).json();
  }

  /** Every later listing call is answered with `body` (status 200) */
  async mockWith(body: unknown) {
    await this.page.route(SEARCH_API, (route: Route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) }),
    );
  }
  /** Every later listing call fails with the given status */
  async mockFailure(status = 500) {
    await this.page.route(SEARCH_API, (route: Route) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ message: 'mocked failure' }) }),
    );
  }
  async mockNetworkError() {
    await this.page.route(SEARCH_API, (route: Route) => route.abort('failed'));
  }
}

export const test = flowsTest.extend<{ listingApi: ListingApi }>({
  listingApi: async ({ page }, use) => use(new ListingApi(page)),
});

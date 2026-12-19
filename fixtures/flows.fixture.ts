/**
 * Layer 2 – FLOW / STATE fixtures.
 * Each one puts the app in a known state and builds on the previous one:
 *
 *   searchTerm (option) -> resultsFor -> productPage -> bagWithItem
 *
 * A test asking for `bagWithItem` automatically gets: home opened,
 * search done, product opened, item added. Teardown runs in reverse order.
 */
import { test as pagesTest } from './pages.fixture';
import { ProductPage } from '../pages/ProductPage';
import { SearchResultsPage } from '../pages/SearchResultsPage';

type FlowFixtures = {
  /** Option fixture: override per file/describe with test.use({ searchTerm: 'shoes' }) */
  searchTerm: string;
  /** Home opened + searched for `searchTerm`; results are visible */
  resultsFor: SearchResultsPage;
  /** First search result opened (new tab) as a ProductPage */
  productPage: ProductPage;
  /** One item already added to the bag; gives its title */
  bagWithItem: { title: string };
};

export const test = pagesTest.extend<FlowFixtures>({
  searchTerm: ['t-shirt', { option: true }],

  resultsFor: async ({ homePage, resultsPage, searchTerm }, use) => {
    await homePage.open();
    await homePage.search(searchTerm);
    await resultsPage.expectResults();
    await use(resultsPage);
  },

  productPage: async ({ resultsFor }, use) => {
    const pdp = new ProductPage(await resultsFor.openFirstProduct());
    await pdp.expectLoaded();
    await use(pdp);
    await pdp.page.close(); // teardown
  },

  bagWithItem: async ({ productPage }, use) => {
    const title = (await productPage.title.innerText()).trim();
    await productPage.addToBag();
    await use({ title });
  },
});

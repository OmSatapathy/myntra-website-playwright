import { test, expect } from '../fixtures';

test.describe('Navigation', () => {
  for (const [label, path] of [
    ['Men', /\/men/], ['Women', /\/women/], ['Kids', /\/kids/], ['Home', /\/home-furnishing|\/home/], ['Beauty', /\/beauty|\/makeup|\/personal-care/],
  ] as const) {
    test(`top menu "${label}" opens its section`, async ({ homePage, page }) => {
      await homePage.open();
      await page.locator('.desktop-navLink').getByText(label, { exact: true }).first().click();
      await expect(page).toHaveURL(path);
    });
  }

  test('logo returns to home page', async ({ homePage, page }) => {
    await page.goto('/shoes');
    await page.locator('a.myntraweb-sprite.desktop-logo, .desktop-logoContainer a').first().click();
    await expect(page).toHaveURL(/myntra\.com\/?$/);
    await expect(homePage.searchBox).toBeVisible();
  });

  test('search term is reflected in the URL and heading', async ({ homePage, resultsPage, page }) => {
    await homePage.open();
    await homePage.search('jeans');
    await resultsPage.expectResults();
    await expect(page).toHaveURL(/jeans/i);
    await expect(resultsPage.heading).toContainText(/jeans/i);
    await expect(resultsPage.itemCount).toContainText(/items/i);
  });
});

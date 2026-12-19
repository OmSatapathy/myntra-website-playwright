import { test, expect } from '../fixtures';

test.describe('Product page', () => {
  test('shows brand, name and price details', async ({ productPage }) => {
    await expect(productPage.title).toBeVisible();
    await expect(productPage.price).toContainText(/₹\s*\d+/);
    await expect(productPage.mrp).toContainText(/\d+/);
    await expect(productPage.discount).toContainText(/OFF/i);
  });

  test('selling price is not higher than MRP', async ({ productPage }) => {
    const num = async (l: typeof productPage.price) => parseInt((await l.innerText()).replace(/[^\d]/g, ''), 10);
    expect(await num(productPage.price)).toBeLessThanOrEqual(await num(productPage.mrp));
  });

  test('has an image gallery with several images', async ({ productPage }) => {
    expect(await productPage.images.count()).toBeGreaterThan(1);
  });

  test('shows product details section', async ({ productPage }) => {
    await expect(productPage.detailsSection).toBeVisible();
  });

  test('pincode field accepts a pincode', async ({ productPage }) => {
    await productPage.pincodeInput.fill('560001');
    await expect(productPage.pincodeInput).toHaveValue('560001');
  });

  test('add to bag without choosing a size asks for a size', async ({ productPage }) => {
    await productPage.addToBagBtn.click();
    await expect(productPage.page.getByText(/select a size/i).first()).toBeVisible();
  });

  test('wishlist requires login for guests', async ({ productPage }) => {
    await productPage.wishlistBtn.click();
    await expect(productPage.page).toHaveURL(/login/i, { timeout: 15_000 });
  });
});

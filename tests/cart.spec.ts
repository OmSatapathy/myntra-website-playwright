import { test, expect } from '../fixtures';

test.describe('Cart', () => {
  test('added item appears in the cart', async ({ bagWithItem, cartPage }) => {
    await cartPage.open();
    await expect(cartPage.items).toHaveCount(1, { timeout: 20_000 });
    await expect(cartPage.items.first()).toContainText(/.+/);
    await expect(cartPage.priceDetails).toBeVisible();
    await expect(cartPage.placeOrderBtn).toBeVisible();
  });

  test('removing the only item empties the cart', async ({ bagWithItem, cartPage }) => {
    await cartPage.open();
    await expect(cartPage.items).toHaveCount(1, { timeout: 20_000 });
    await cartPage.removeFirstItem();
    await expect(cartPage.items).toHaveCount(0, { timeout: 15_000 });
  });

  test('empty cart shows empty state', async ({ cartPage }) => {
    await cartPage.open();
    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.emptyMessage).toBeVisible({ timeout: 15_000 });
  });
});

test.describe('Cart – details and multiple items', () => {
  test('cart shows quantity, size and price breakdown', async ({ bagWithItem, cartPage, page }) => {
    await cartPage.open();
    await expect(cartPage.items).toHaveCount(1, { timeout: 20_000 });
    await expect(cartPage.items.first()).toContainText(/Qty:\s*1/i);
    await expect(cartPage.items.first()).toContainText(/Size:/i);
    await expect(page.getByText(/PRICE DETAILS \(1 Item\)/i)).toBeVisible();
    await expect(page.getByText('Total MRP')).toBeVisible();
    await expect(cartPage.totalAmount).toContainText(/₹\s*\d+/);
  });

  test('cart item belongs to the product that was added', async ({ bagWithItem, cartPage }) => {
    await cartPage.open();
    await expect(cartPage.items).toHaveCount(1, { timeout: 20_000 });
    // the PDP title is "Brand Name"; the cart shows the name part
    const nameWords = bagWithItem.title.split(/\s+/).slice(0, 2).join(' ');
    await expect(cartPage.items.first()).toContainText(new RegExp(nameWords.split(' ')[0], 'i'));
  });

  test('two different products give two cart items', async ({ resultsFor, cartPage }) => {
    for (const index of [0, 1]) {
      const pdp = new (await import('../pages/ProductPage')).ProductPage(await resultsFor.openProductAt(index));
      await pdp.expectLoaded();
      await pdp.addToBag();
      await pdp.page.close();
    }
    await cartPage.open();
    await expect(cartPage.items).toHaveCount(2, { timeout: 20_000 });
    await expect(cartPage.page.getByText(/PRICE DETAILS \(2 Items\)/i)).toBeVisible();
  });
});

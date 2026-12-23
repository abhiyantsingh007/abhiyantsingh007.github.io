import { test, expect, type Page } from '@playwright/test';

async function sortBy(page: Page, column: 'Rank' | 'Votes') {
  await page.goto('/overall');
  const sorted = page.waitForResponse(/orderBy=/);
  await page.locator('thead').getByText(column, { exact: true }).click();
  await sorted;
}

test('sorting by Rank starts at 1 and goes up one by one', async ({ page }) => {
  await sortBy(page, 'Rank');
  await expect(page.locator('tbody td:nth-child(4)')).toHaveText(['1', '2', '3', '4', '5']);
});

test('control: sorting by Votes goes from high to low', async ({ page }) => {
  await sortBy(page, 'Votes');
  const votes = (await page.locator('tbody td:nth-child(5)').allInnerTexts()).map(Number);
  expect(votes).toHaveLength(5);
  expect(votes).toEqual([...votes].sort((a, b) => b - a));
});

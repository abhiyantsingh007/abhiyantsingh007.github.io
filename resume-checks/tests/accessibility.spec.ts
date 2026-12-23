import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './resume-page';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no WCAG A or AA problems found by axe, ${colorScheme} mode`, async ({ resume, page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await resume.open();
    await page.locator('details.more').evaluateAll(all => all.forEach(d => d.setAttribute('open', '')));
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const summary = violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`);
    expect(summary).toEqual([]);
  });
}

test('the keyboard reaches the content first, with a visible focus ring', async ({ resume, page }) => {
  await resume.open();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#content')).toBeFocused();
  await page.keyboard.press('Tab');
  const focused = page.locator('main a:focus');
  await expect(focused).toHaveText('Download resume (PDF)');
  await expect(focused).toHaveCSS('outline-style', 'solid');
});

test('nothing moves when the visitor asks for less motion', async ({ resume, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await resume.open();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

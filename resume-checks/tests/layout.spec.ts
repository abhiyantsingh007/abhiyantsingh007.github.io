import { test, expect } from './resume-page';

test('the first screen shows the proof', async ({ resume }) => {
  await resume.open();
  const { name, role, pdfLink, firstNumber } = resume;
  for (const part of [name, role, pdfLink, firstNumber]) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
});

test('each number in the proof panel sits next to its own label', async ({ resume }) => {
  await resume.open();
  for (const row of await resume.proof.locator('dl > div').all()) {
    const number = (await row.getByRole('definition').boundingBox())!;
    const label = (await row.getByRole('term').boundingBox())!;
    const middle = (box: { y: number; height: number }) => box.y + box.height / 2;
    expect(Math.abs(middle(number) - middle(label)), await row.innerText()).toBeLessThan(4);
  }
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`no sideways scroll at ${width} px`, async ({ resume, page }) => {
    await page.setViewportSize({ width, height: 844 });
    await resume.open();
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(extra).toBe(0);
  });
}

test('the menu works at this screen size', async ({ resume, page, isMobile }) => {
  await resume.open();
  if (isMobile) await page.getByText('Menu', { exact: true }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Experience' }).click();
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
});

test('links and buttons are big enough to tap', async ({ resume, page }) => {
  await resume.open();
  const targets = page.locator('nav a:visible, .btn:visible, summary:visible, footer a:visible');
  for (const target of await targets.all()) {
    const box = await target.boundingBox();
    expect(box!.height, await target.innerText()).toBeGreaterThanOrEqual(40);
  }
});

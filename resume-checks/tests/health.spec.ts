import { test, expect } from './resume-page';

test('no console errors and no failed requests', async ({ resume, page }) => {
  const problems: string[] = [];
  page.on('pageerror', error => problems.push(`script error: ${error.message}`));
  page.on('console', message => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('response', response => {
    if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
  });

  await resume.open();
  await resume.readToTheEnd();

  const brokenImages = await page.locator('img').evaluateAll(all =>
    (all as HTMLImageElement[]).filter(img => img.naturalWidth === 0).map(img => img.src),
  );
  expect(problems).toEqual([]);
  expect(brokenImages).toEqual([]);
});

test('the page stays light: under 500 KB, and no video until play', async ({ resume, page }) => {
  let bytes = 0;
  const videos: string[] = [];
  page.on('response', async response => {
    if (response.url().endsWith('.mp4')) videos.push(response.url());
    else bytes += (await response.body().catch(() => Buffer.alloc(0))).length;
  });
  await resume.open();
  await resume.readToTheEnd();
  expect(videos).toEqual([]);
  expect(bytes).toBeGreaterThan(50_000);
  expect(bytes).toBeLessThan(500_000);
});

test('each video plays when asked', async ({ resume, page }) => {
  await resume.open();
  for (const video of await page.locator('video').all()) {
    await video.scrollIntoViewIfNeeded();
    await video.evaluate((v: HTMLVideoElement) => v.play());
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.2);
    await video.evaluate((v: HTMLVideoElement) => v.pause());
  }
});

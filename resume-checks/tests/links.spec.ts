import type { Page } from '@playwright/test';
import { test, expect } from './resume-page';

test('every menu link goes to a section', async ({ resume, page }) => {
  await resume.open();
  const targets = await page.locator('a[href^="#"]').evaluateAll(links => links.map(a => a.getAttribute('href')!));
  expect(targets.length).toBeGreaterThan(5);
  for (const target of new Set(targets)) {
    await expect(page.locator(target), `${target} exists once`).toHaveCount(1);
  }
});

test('every file the page uses exists', async ({ resume, page, request }) => {
  await resume.open();
  const urls = await page.evaluate(() => {
    const found = [...document.querySelectorAll('[src], [href], [poster]')].flatMap(el =>
      ['src', 'href', 'poster'].map(name => el.getAttribute(name)).filter(value => value !== null),
    );
    return [...new Set(found.map(value => new URL(value, document.baseURI)))]
      .filter(url => url.origin === location.origin)
      .map(url => url.href.split('#')[0]);
  });
  for (const url of new Set(urls)) {
    expect((await request.get(url)).status(), url).toBe(200);
  }
});

test('outside links are not dead', async ({ resume, page, request, isMobile }) => {
  test.skip(!process.env.CHECK_OUTSIDE_LINKS, 'Runs in GitHub Actions, or with CHECK_OUTSIDE_LINKS=1');
  test.skip(isMobile, 'The links are the same at every size, so one run is enough');
  await resume.open();
  const links = await page.locator('a[href^="http"]').evaluateAll(all => all.map(a => (a as HTMLAnchorElement).href));

  // Only "not found" and "gone" mean a dead link. Some sites block scripts with 403, 429 or 999.
  // A site that is slow or down says nothing about this page, so it gives a warning and not a failure.
  const dead: string[] = [];
  await Promise.all([...new Set(links)].map(async url => {
    try {
      const status = (await request.get(url, { timeout: 15_000 })).status();
      if (status === 404 || status === 410) dead.push(`${url} answered ${status}`);
    } catch (error) {
      const description = `No answer from ${url}: ${(error as Error).message.split('\n')[0]}`;
      test.info().annotations.push({ type: 'warning', description });
      console.warn(description);
    }
  }));
  expect(dead).toEqual([]);
});

// A stand-in for the clipboard, so a test run never changes the real one.
const replaceClipboard = async (page: Page, save: (text: string) => void) => {
  await page.exposeFunction('saveCopiedText', save);
  await page.addInitScript(() => {
    const clipboard = { writeText: (text: string) => (window as any).saveCopiedText(text) };
    Object.defineProperty(navigator, 'clipboard', { value: clipboard });
  });
};

test('the email button copies the address', async ({ resume, page }) => {
  let copied = '';
  await replaceClipboard(page, text => { copied = text; });
  await resume.open();
  await resume.copyButton.click();
  await expect(resume.copyButton).toHaveText('Copied');
  expect(copied).toBe('abhiyantsingh007@gmail.com');
});

test('a double click at the edge of the email button does not reach the next button', async ({ resume, page }) => {
  await replaceClipboard(page, () => {});
  await resume.open();
  const { width, height } = (await resume.copyButton.boundingBox())!;
  await resume.copyButton.dblclick({ position: { x: width - 8, y: height / 2 }, delay: 120 });
  await expect(resume.copyButton).toHaveText('Copied');
  expect(new URL(page.url()).pathname).toBe('/resume/');
});

for (const { clipboard, message, save } of [
  { clipboard: 'works', message: 'Copied', save: () => {} },
  { clipboard: 'is blocked', message: 'Copy failed: select the address', save: () => { throw new Error('blocked'); } },
]) {
  test(`the email button gets its label back after a double click when the clipboard ${clipboard}`, async ({ resume, page }) => {
    await replaceClipboard(page, save);
    await page.clock.install();
    await resume.open();
    await resume.copyButton.dblclick();
    await expect(resume.copyButton).toHaveText(message);
    await resume.copyButton.click(); // and once more while the message shows
    await expect(resume.copyButton).toHaveText(message);

    // Past every timer the clicks started, so a label that comes back only for a moment does not pass.
    await page.clock.runFor(5_000);
    await expect(resume.copyButton).toHaveText('Copy email');
  });
}

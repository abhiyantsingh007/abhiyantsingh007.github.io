import { test, expect } from './resume-page';

const address = 'https://abhiyantsingh007.github.io/resume/';

test('search engines get a title, a description and one address', async ({ resume, page, request }) => {
  await resume.open();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', address);
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  expect(description!.length).toBeGreaterThan(70);
  expect(description!.length).toBeLessThanOrEqual(160);

  const sitemap = await request.get('/resume/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain(`<loc>${address}</loc>`);
});

test('the structured data describes a profile page about a person', async ({ resume, page }) => {
  await resume.open();
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data['@type']).toBe('ProfilePage');
  expect(data.mainEntity).toMatchObject({ '@type': 'Person', name: 'Abhiyant Singh', url: address });
});

test('the share image is there and has the size it claims', async ({ resume, page, baseURL }) => {
  await resume.open();
  const meta = (name: string) => page.locator(`meta[property="og:${name}"]`).getAttribute('content');
  const image = (await meta('image'))!.replace('https://abhiyantsingh007.github.io', baseURL!);
  const size = await page.evaluate(async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return [String(img.naturalWidth), String(img.naturalHeight)];
  }, image);
  expect(size).toEqual([await meta('image:width'), await meta('image:height')]);
});

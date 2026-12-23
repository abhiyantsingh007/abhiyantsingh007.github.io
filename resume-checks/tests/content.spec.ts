import { test, expect } from './resume-page';

const sections = ['Two test frameworks', 'Work samples', 'Three findings', 'How I test', 'Experience', 'Skills', 'Contact'];

test('the page says who he is and what he does', async ({ resume, page }) => {
  await resume.open();
  await expect(page).toHaveTitle('Abhiyant Singh - Senior QA Automation Engineer');
  await expect(resume.name).toHaveText('Abhiyant Singh');
  for (const section of sections) {
    await expect(page.getByRole('heading', { name: section, exact: true })).toBeVisible();
  }
});

test('iOS is spelled the way Apple spells it', async ({ resume, page }) => {
  await resume.open();
  const text = await page.locator('body').innerText();
  expect(text).toContain('iOS and Android');
  expect(text).not.toMatch(/\b(IOS|Ios)\b/);
});

test('headings are in order, with no level skipped', async ({ resume, page }) => {
  await resume.open();
  const levels = await page.locator('h1, h2, h3, h4').evaluateAll(all => all.map(h => Number(h.tagName[1])));
  expect(levels.filter(level => level === 1)).toHaveLength(1);
  levels.reduce((previous, level) => {
    expect(level - previous, `h${previous} is followed by h${level}`).toBeLessThanOrEqual(1);
    return level;
  });
});

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false });

  test('all the text is still there', async ({ page }) => {
    await page.goto('/resume/');
    for (const section of sections) {
      await expect(page.getByRole('heading', { name: section, exact: true })).toBeVisible();
    }
    const text = await page.locator('main').innerText();
    for (const words of ['Senior QA Automation Engineer', '1,850', 'SculptSoft', 'Chenoa Information Services', 'REST Assured']) {
      expect(text).toContain(words);
    }
    await expect(page.getByRole('button', { name: 'Copy email' })).toBeHidden();
  });
});

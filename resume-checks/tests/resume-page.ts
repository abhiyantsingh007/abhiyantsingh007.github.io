import { test as base, expect, type Locator, type Page } from '@playwright/test';

/** The resume page. Specs use this, so a markup change is fixed in one place. */
export class ResumePage {
  readonly name: Locator;
  readonly role: Locator;
  readonly proof: Locator;
  readonly firstNumber: Locator;
  readonly pdfLink: Locator;
  readonly wordLink: Locator;
  readonly copyButton: Locator;

  constructor(readonly page: Page) {
    this.name = page.getByRole('heading', { level: 1 });
    this.role = page.getByText('Senior QA Automation Engineer', { exact: true });
    this.proof = page.getByTestId('proof');
    this.firstNumber = this.proof.getByRole('definition').first();
    this.pdfLink = page.getByRole('link', { name: 'Download resume (PDF)' });
    this.wordLink = page.getByRole('link', { name: 'Resume, Word' });
    this.copyButton = page.getByRole('button', { name: /^cop/i }); // the label changes after a click
  }

  async open() {
    // The badge shows the result of this suite, so the suite must not depend on it.
    await this.page.route('https://github.com/**/badge.svg', route =>
      route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="90" height="20"/>' }),
    );
    const response = await this.page.goto('/resume/');
    expect(response?.status(), 'the page loads').toBe(200);
    await expect(this.name).toBeVisible();
  }

  /** Scrolls like a reader, so lazy images load. */
  async readToTheEnd() {
    const height = await this.page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await this.page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
      await this.page.waitForTimeout(60);
    }
    await this.page.waitForLoadState('networkidle');
  }
}

export const test = base.extend<{ resume: ResumePage }>({
  resume: async ({ page }, use) => {
    await use(new ResumePage(page));
  },
});

export { expect };

import { defineConfig } from '@playwright/test';

// No BASE_URL: test the files in this repository on a local server.
// BASE_URL set: test that site instead, for example the published page.
const liveSite = process.env.BASE_URL;
const localSite = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0, // a check that needs a second try is a problem to fix, not to hide
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }], ['github']] : 'list',
  use: {
    baseURL: liveSite || localSite,
    channel: process.env.PW_CHANNEL, // set to "chrome" to use the Chrome already installed
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'phone',
      use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
      // Downloads and page details do not change with the screen size.
      testIgnore: /(downloads|page-details)\.spec\.ts/,
    },
  ],
  webServer: liveSite ? undefined : { command: 'node serve.mjs', url: `${localSite}/resume/`, reuseExistingServer: false },
});

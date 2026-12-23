import { defineConfig } from '@playwright/test';

// The regression test from the bug report on the resume page. It tests someone else's
// practice app and fails until that app is fixed, so it is not part of the site checks.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
  use: { baseURL: 'https://buggy.justtestit.org', channel: process.env.PW_CHANNEL },
});

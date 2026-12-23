# Resume site checks

Playwright and TypeScript checks for https://abhiyantsingh007.github.io/resume/

| File | What it checks |
|---|---|
| `tests/content.spec.ts` | Title, sections, heading order, the spelling of iOS, and all the text with JavaScript off |
| `tests/links.spec.ts` | Menu links, every file the page uses, outside links, the copy button |
| `tests/layout.spec.ts` | The first screen, no sideways scroll from 320 to 1440 px, the menu, tap sizes |
| `tests/accessibility.spec.ts` | axe (WCAG A and AA) in light and dark mode, keyboard focus, reduced motion |
| `tests/health.spec.ts` | Console errors, failed requests, broken images, page weight, video playback |
| `tests/downloads.spec.ts` | The PDF and Word files: name, text, reading order, no phone number |
| `tests/page-details.spec.ts` | Canonical link, sitemap, structured data, share image |

`tests/resume-page.ts` is the page object. All specs use it.

## Run it

You need Node 22 or newer.

```
cd resume-checks
npm ci
npx playwright install chromium
npm test
```

This tests the files in the repository on a local server. Other options:

- `PW_CHANNEL=chrome npm test` uses the Chrome you already have, with no browser download.
- `npm run test:live` tests the published page.
- `CHECK_OUTSIDE_LINKS=1 npm test` also checks links to other sites. Only 404 and 410 fail. A site that does
  not answer gives a warning.

## When it runs on GitHub

- On a push to `main` that changes the page or the checks: it tests the files in that commit.
- Every Monday, and when started by hand: it tests the published page.

It uses the Google Chrome that is already on the GitHub runner.

There are no retries. A check that passes only on the second try is a problem to fix.

## Bug sample

`samples/sort-by-rank.spec.ts` is the regression test from the bug report on the page. It tests a public
practice app and fails until that app is fixed, so it is not part of the site checks. Run it with
`npm run sample`.

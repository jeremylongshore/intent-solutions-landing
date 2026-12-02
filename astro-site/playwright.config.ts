import { defineConfig, devices } from '@playwright/test';

// One runner for every browser check on intentsolutions.io: journeys, console
// errors, overflow, tap targets, focus, axe and screenshots. Thresholds and the
// rules for changing them are in tests/TESTING.md.
//
// Screenshots only compare cleanly when the renderer is identical, so the suite
// is run inside the pinned Playwright container (scripts/design-qa.sh), locally
// and in CI. Running `npx playwright test` on a bare host works for everything
// except tests/visual.

const port = process.env.PLAYWRIGHT_PORT || '4382';
const baseURL = process.env.BASE_URL || `http://127.0.0.1:${port}`;

// ci      = the committed baseline (tests/routes.ts, CI_WIDTHS)
// release = every width in every engine, compared against a baseline rendered
//           from a named commit and kept out of git (see TESTING.md)
const matrix = process.env.VISUAL_MATRIX === 'release' ? 'release' : 'ci';


export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  // Clears the last run's measurements and records what this run must produce.
  globalSetup: './tests/support/global-setup.ts',
  outputDir: 'test-results',
  timeout: 120_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      // The everyday tolerance. VISUAL_STRICT=1 adds an exact comparison on
      // top of this one, in tests/visual/pages.spec.ts.
      maxDiffPixelRatio: 0.001,
    },
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a gate that passes on the second try is hiding a flake.
  retries: 0,
  // In CI and in strict mode a missing baseline is a failure and nothing is
  // written. Locally a missing one is created, and the test still fails once.
  updateSnapshots: process.env.CI || process.env.VISUAL_STRICT === '1' ? 'none' : 'missing',
  // Two workers: enough for a four-core CI runner, and polite on a shared box.
  workers: 2,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'tests/reports/playwright-html', open: 'never' }],
    ['json', { outputFile: 'tests/reports/results.json' }],
  ],
  snapshotPathTemplate: `{testDir}/visual/__screenshots__/${matrix}/{projectName}/{arg}{ext}`,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Set per test from tests/routes.ts. One device pixel per CSS pixel keeps
    // baselines small and identical across engines.
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    // A service worker could answer requests outside the network policy in
    // tests/support/fixtures.ts. The site registers none; keep it that way here.
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
    // WebKit with an iPhone profile. This is emulation, not Safari on a phone:
    // no real address bar, safe areas or touch keyboard. Reports must say so.
    { name: 'iphone-emulated', use: { ...devices['iPhone 13'] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npm run preview -- --host 127.0.0.1 --port ${port}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});

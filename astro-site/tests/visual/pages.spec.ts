import { test, expect, settle } from '../support/fixtures';
import { allVisualCells, visualCells } from '../routes';

// Screenshots against committed baselines: full pages in Chromium, the first
// screen in Firefox and WebKit (tests/routes.ts says why).
//
// Baselines are only valid from the pinned Playwright container
// (scripts/design-qa.sh): a different font stack or browser build shifts
// glyphs by a pixel and every page fails. Never regenerate one to make a
// failure go away; a baseline change needs an entry in BASELINE-LOG.md, and CI
// rejects a pull request that changes screenshots without one.
//
// One test per page and width, so they run in parallel and fail one at a time.
// Which cells an engine takes is decided in tests/routes.ts; the rest skip.

const own = (project: string, title: string) =>
  visualCells(project).find((cell) => title === `screenshot ${cell.route.slug} @${cell.width}`);

// Skipped in a hook, before any browser context is created.
test.beforeEach(({}, testInfo) => {
  test.skip(!own(testInfo.project.name, testInfo.title), "not in this engine's matrix");
});

for (const { route, width, height } of allVisualCells()) {
  test(`screenshot ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
    await settle(page, route.path, { width, height });
    if (route.prepare) await page.evaluate(route.prepare);
    await expect(page).toHaveScreenshot(`${route.slug}-${width}.png`, {
      fullPage: own(testInfo.project.name, testInfo.title)!.fullPage,
      mask: (route.mask ?? []).map((selector) => page.locator(selector)),
    });
  });
}

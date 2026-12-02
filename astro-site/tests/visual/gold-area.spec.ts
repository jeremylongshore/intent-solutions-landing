import { test, settle } from '../support/fixtures';
import { ratchet } from '../support/ratchet';
import { KEY_ROUTES, HEIGHT_FOR } from '../routes';
import { goldShare } from '../support/detectors';

// Skipped in a hook, before any browser context is created, so the other
// projects pass over these tests at no cost.
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'measured once, in Chromium');
});

// Gold-area budget: the share of the first screen painted in the brand's
// yellow-gold family, in tenths of a percent.
//
// The brand rule is that gold is an accent, not a ground. This turns the rule
// into a number so "the homepage is a wall of yellow" is a failing test rather
// than an opinion. The family is defined by hue, so it covers the 2026-11-28
// stripe yellow (#FFC21A) and the Night & Gold gold (#E1A51D) alike.

for (const route of KEY_ROUTES) {
  for (const width of [390, 1440]) {
    test(`gold area ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
      await settle(page, route.path, { width, height: HEIGHT_FOR[width] });
      const share = await goldShare(page);
      const cell = `${route.slug}@${width}`;
      const tenths = Math.ceil(share * 1000);
      ratchet('gold-area', cell, { [`${cell}::gold-per-mille`]: tenths }, [`${(share * 100).toFixed(1)}% of the first screen is gold`]);
    });
  }
}

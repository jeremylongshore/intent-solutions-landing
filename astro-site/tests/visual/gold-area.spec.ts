import { test, expect, settle } from '../support/fixtures';
import { ratchet } from '../support/ratchet';
import { MEASURED, cellName } from '../routes';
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
//
// Two limits apply. The ratchet holds each key route at what was last
// measured, so gold cannot creep. The budget is the ceiling no logged rise may
// cross: 5% of a first screen (tests/TESTING.md, 000-docs/096).
const BUDGET_PER_MILLE = 50;

for (const measured of MEASURED['gold-area']) {
  const { route, width, height } = measured;
  test(`gold area ${route.slug} @${width}`, async ({ page, trap }) => {
    await settle(page, route.path, { width, height });
    const { share, pixels } = await goldShare(page);
    const cell = cellName(measured);
    const tenths = Math.ceil(share * 1000);
    ratchet('gold-area', cell, { [`${cell}::gold-per-mille`]: tenths }, [`${(share * 100).toFixed(1)}% of the first screen is gold`], pixels);
    expect(tenths, `${cell}: gold is ${(share * 100).toFixed(1)}% of the first screen; the budget is ${BUDGET_PER_MILLE / 10}%`).toBeLessThanOrEqual(BUDGET_PER_MILLE);
  });
}

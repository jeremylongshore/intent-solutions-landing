import AxeBuilder from '@axe-core/playwright';
import { test, expect, settle } from '../support/fixtures';
import { ratchet } from '../support/ratchet';
import { MEASURED, cellName } from '../routes';

// Skipped in a hook, before any browser context is created, so the other
// projects pass over these tests at no cost.
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'measured once, in Chromium');
});

// Automated accessibility checks with axe.
//
// axe finds a subset of WCAG failures (rules that can be decided from the DOM
// and computed style). A clean run here is NOT conformance: keyboard order,
// focus visibility, screen-reader output, zoom reflow and meaning conveyed by
// colour still need the manual checks listed in tests/TESTING.md.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// A11Y_RELEASE=1 is the bar for a release that changes how pages look: no
// violation of impact serious or critical on any route in the matrix. The one
// exception is a node inside the shared estate bar, whose source belongs to
// the estate and is not changed from this repository; those are listed in the
// test output and tracked there.
const release = process.env.A11Y_RELEASE === '1';
const ESTATE_BAR = '.is-estate-bar';

for (const measured of MEASURED.axe) {
  const { route, width, height } = measured;
  test(`axe ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
    await settle(page, route.path, { width, height });
    const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const cell = cellName(measured);
    const counts: Record<string, number> = {};
    const detail: string[] = [];
    for (const violation of result.violations) {
      counts[`${cell}::${violation.id}`] = violation.nodes.length;
      for (const node of violation.nodes) {
        detail.push(`${violation.id} [${violation.impact}] ${node.target.join(' ')} :: ${node.failureSummary?.split('\n').slice(1, 2).join(' ').trim()}`);
      }
    }
    await testInfo.attach('axe-violations.json', { body: JSON.stringify(result.violations, null, 2), contentType: 'application/json' });
    await testInfo.attach('axe-incomplete.json', { body: JSON.stringify(result.incomplete, null, 2), contentType: 'application/json' });
    // A clean page has no counts, so what shows axe ran is how many rules it evaluated.
    const rulesRun = result.passes.length + result.violations.length + result.incomplete.length + result.inapplicable.length;
    ratchet('axe', cell, counts, detail, rulesRun);

    if (release) {
      const blocking: string[] = [];
      const estate: string[] = [];
      for (const violation of result.violations) {
        if (violation.impact !== 'serious' && violation.impact !== 'critical') continue;
        for (const node of violation.nodes) {
          const selector = node.target.join(' ');
          // A target with more than one part is inside a frame or shadow root,
          // which the estate bar never is, so it is never excused.
          const inBar =
            node.target.length === 1 &&
            (await page
              .locator(String(node.target[0]))
              .first()
              .evaluate((element, bar) => Boolean(element.closest(bar)), ESTATE_BAR)
              .catch(() => false));
          (inBar ? estate : blocking).push(`${violation.id} [${violation.impact}] ${selector}`);
        }
      }
      if (estate.length) await testInfo.attach('estate-bar-violations.txt', { body: estate.join('\n'), contentType: 'text/plain' });
      expect(blocking, `serious or critical axe violations on ${cell}`).toEqual([]);
    }
  });
}

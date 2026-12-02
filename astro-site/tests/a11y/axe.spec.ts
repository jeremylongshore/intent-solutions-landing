import AxeBuilder from '@axe-core/playwright';
import { test, settle } from '../support/fixtures';
import { ratchet } from '../support/ratchet';
import { measuredCells } from '../routes';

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

for (const { route, width, height } of measuredCells([375, 1440])) {
  test(`axe ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
    await settle(page, route.path, { width, height });
    const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const cell = `${route.slug}@${width}`;
    const measured: Record<string, number> = {};
    const detail: string[] = [];
    for (const violation of result.violations) {
      measured[`${cell}::${violation.id}`] = violation.nodes.length;
      for (const node of violation.nodes) {
        detail.push(`${violation.id} [${violation.impact}] ${node.target.join(' ')} :: ${node.failureSummary?.split('\n').slice(1, 2).join(' ').trim()}`);
      }
    }
    await testInfo.attach('axe-violations.json', { body: JSON.stringify(result.violations, null, 2), contentType: 'application/json' });
    await testInfo.attach('axe-incomplete.json', { body: JSON.stringify(result.incomplete, null, 2), contentType: 'application/json' });
    ratchet('axe', cell, measured, detail);
  });
}

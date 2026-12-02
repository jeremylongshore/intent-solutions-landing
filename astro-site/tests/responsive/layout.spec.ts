import { test, settle } from '../support/fixtures';
import { ratchet } from '../support/ratchet';
import { measuredCells, ROUTES } from '../routes';
import { overflowingElements, smallTapTargets, obscuredFocusStops } from '../support/detectors';

// Skipped in a hook, before any browser context is created, so the other
// projects pass over these tests at no cost.
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'measured once, in Chromium');
});

// Sideways overflow, measured from element boxes.
//
// The layout sets `overflow-x: clip` on html and body, so the usual check
// (scrollWidth > clientWidth) always passes even when content is cut off at the
// right edge. This looks at every visible element instead: anything that
// extends past the viewport and is not inside its own scroll or clip container
// is a defect a visitor would see as cropped content.

// 320 CSS px is the WCAG 1.4.10 reflow width.
for (const { route, width, height } of measuredCells([320, 375, 768, 1440])) {
  test(`overflow ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
    await settle(page, route.path, { width, height });
    const offenders = await overflowingElements(page);
    const cell = `${route.slug}@${width}`;
    ratchet('overflow', cell, { [`${cell}::overflowing`]: offenders.length }, offenders);
  });
}

// Tap targets at phone width.
//  lt24: smaller than 24 by 24 CSS px, the WCAG 2.5.8 (AA) minimum. Links inside
//        a sentence are exempt, as the criterion allows.
//  lt44: smaller than 44 by 44, the house target for anything a thumb must hit.
for (const { route, width, height } of measuredCells([375])) {
  test(`tap targets ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
    await settle(page, route.path, { width, height });
    const result = await smallTapTargets(page);
    const cell = `${route.slug}@${width}`;
    ratchet(
      'tap-targets',
      cell,
      { [`${cell}::lt24`]: result.small24.length, [`${cell}::lt44`]: result.small44.length },
      [...result.small24.map((line) => `lt24 ${line}`), ...result.small44.map((line) => `lt44 ${line}`)],
    );
  });
}

// Focus not obscured (WCAG 2.4.11, AA): tab through the page on a short phone
// screen and count the stops where sticky or fixed chrome sits on top of the
// focused element.
const FOCUS_ROUTES = ROUTES.filter((route) => ['home', 'economics-chapter', 'bbb', 'contact'].includes(route.slug));
for (const route of FOCUS_ROUTES) {
  test(`focus not obscured ${route.slug} @375`, async ({ page, trap }, testInfo) => {
    await settle(page, route.path, { width: 375, height: 667 });
    const { stops, obscured } = await obscuredFocusStops(page);
    const cell = `${route.slug}@375`;
    ratchet('focus-obscured', cell, { [`${cell}::obscured`]: obscured.length }, [`${stops} tab stops`, ...obscured]);
  });
}

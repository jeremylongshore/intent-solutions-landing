import { test, expect, settle } from '../support/fixtures';
import { ratchet } from '../support/ratchet';
import { MEASURED, cellName } from '../routes';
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

for (const measured of MEASURED.overflow) {
  const { route, width, height } = measured;
  test(`overflow ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
    await settle(page, route.path, { width, height });
    const { examined, offenders } = await overflowingElements(page);
    const cell = cellName(measured);
    ratchet('overflow', cell, { [`${cell}::overflowing`]: offenders.length }, offenders, examined);
  });
}

// Tap targets at phone width.
//  lt24: smaller than 24 by 24 CSS px, the WCAG 2.5.8 (AA) minimum. Links inside
//        a sentence are exempt from this count, as the criterion allows.
//  lt44: smaller than 44 by 44, the house target for anything a thumb must hit.
//        Sentence links are counted here.
for (const measured of MEASURED['tap-targets']) {
  const { route, width, height } = measured;
  test(`tap targets ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
    await settle(page, route.path, { width, height });
    const result = await smallTapTargets(page);
    const cell = cellName(measured);
    ratchet(
      'tap-targets',
      cell,
      { [`${cell}::lt24`]: result.small24.length, [`${cell}::lt44`]: result.small44.length },
      [...result.small24.map((line) => `lt24 ${line}`), ...result.small44.map((line) => `lt44 ${line}`)],
      result.examined,
    );
  });
}

// Focus not obscured (WCAG 2.4.11, AA): tab through the page on a short phone
// screen and count the stops where sticky or fixed chrome sits on top of the
// focused element, or the element is left outside the viewport.
for (const measured of MEASURED['focus-obscured']) {
  const { route, width, height } = measured;
  test(`focus not obscured ${route.slug} @${width}`, async ({ page, trap }) => {
    await settle(page, route.path, { width, height });
    const { stops, tabbable, obscured } = await obscuredFocusStops(page);
    // The walk has to reach the page's controls, not stop after the header. It
    // need not match the count exactly (a control can open others), but a walk
    // that reaches under four fifths of them has been cut short.
    expect(tabbable, 'controls a keyboard can reach').toBeGreaterThan(5);
    expect(stops, `tab stops reached, of ${tabbable} controls`).toBeGreaterThanOrEqual(Math.floor(tabbable * 0.8));
    const cell = cellName(measured);
    ratchet('focus-obscured', cell, { [`${cell}::obscured`]: obscured.length }, [`${stops} tab stops of ${tabbable} controls`, ...obscured], stops);
  });
}

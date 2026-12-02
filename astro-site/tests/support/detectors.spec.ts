import { test, expect, settle } from './fixtures';
import { overflowingElements, smallTapTargets, obscuredFocusStops, goldShare } from './detectors';

// Planted defects. Each test breaks a real page in one specific way and
// requires the detector to report it, then removes the defect and requires
// silence. If a detector stops firing, the ratchets built on it would pass
// forever; these tests are what stops that.

const phone = { width: 375, height: 667 };

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'detectors are measured in Chromium');
});

test('overflow detector reports an element pushed past the viewport', async ({ page, trap }) => {
  await settle(page, '/contact/', phone);
  expect((await overflowingElements(page)).offenders).toEqual([]);
  await page.evaluate(() => {
    const wide = document.createElement('div');
    wide.id = 'planted-overflow';
    wide.style.cssText = 'width: 900px; height: 20px; background: red;';
    document.querySelector('main')!.prepend(wide);
  });
  // The page clips sideways overflow, so the usual check stays silent...
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  // ...and this one does not.
  const { examined, offenders: found } = await overflowingElements(page);
  expect(examined).toBeGreaterThan(20);
  expect(found.length).toBe(1);
  expect(found[0]).toContain('#planted-overflow');
  await page.evaluate(() => document.getElementById('planted-overflow')!.remove());
  expect((await overflowingElements(page)).offenders).toEqual([]);
});

test('overflow detector ignores content inside its own scroll container', async ({ page, trap }) => {
  await settle(page, '/contact/', phone);
  await page.evaluate(() => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'overflow-x: auto; width: 100%;';
    scroller.innerHTML = '<div style="width: 900px; height: 20px"></div>';
    document.querySelector('main')!.prepend(scroller);
  });
  expect((await overflowingElements(page)).offenders).toEqual([]);
});

test('overflow detector reports a fixed control pushed off the right edge', async ({ page, trap }) => {
  await settle(page, '/contact/', phone);
  await page.evaluate(() => {
    const bar = document.createElement('div');
    bar.id = 'planted-fixed';
    bar.style.cssText = 'position: fixed; bottom: 0; left: 300px; width: 300px; height: 40px; background: red;';
    document.body.append(bar);
  });
  const { offenders: found } = await overflowingElements(page);
  expect(found.some((line) => line.includes('#planted-fixed'))).toBe(true);
});

test('tap-target detector reports a 20px button, and counts a sentence link against 44 only', async ({ page, trap }) => {
  await settle(page, '/contact/', phone);
  const before = await smallTapTargets(page);
  await page.evaluate(() => {
    const main = document.querySelector('main')!;
    const button = document.createElement('button');
    button.textContent = 'planted';
    button.style.cssText = 'width: 20px; height: 20px; padding: 0; font-size: 8px; display: block;';
    main.prepend(button);
    const sentence = document.createElement('p');
    sentence.innerHTML = 'A sentence long enough to count as running text, with <a href="/">a link</a> inside it.';
    main.prepend(sentence);
  });
  const after = await smallTapTargets(page);
  expect(after.small24.length).toBe(before.small24.length + 1);
  expect(after.small24.some((line) => line.includes('"planted" 20x20'))).toBe(true);
  // The sentence link is exempt from the 24px count and still short of 44.
  expect(after.small24.some((line) => line.includes('"a link"'))).toBe(false);
  expect(after.small44.some((line) => line.includes('"a link"'))).toBe(true);
  expect(after.small44.length).toBe(before.small44.length + 2);
});

test('tap-target detector does not treat a row of sibling links as a sentence', async ({ page, trap }) => {
  await settle(page, '/contact/', phone);
  const before = await smallTapTargets(page);
  await page.evaluate(() => {
    const row = document.createElement('p');
    row.innerHTML = '<a href="/a/">one</a> <a href="/b/">two</a> <a href="/c/">three</a>';
    row.style.fontSize = '10px';
    document.querySelector('main')!.prepend(row);
  });
  const after = await smallTapTargets(page);
  expect(after.small24.length).toBe(before.small24.length + 3);
});

test('focus detector reports a stop covered by fixed chrome', async ({ page, trap }) => {
  await settle(page, '/privacy/', phone);
  const clean = await obscuredFocusStops(page, 12);
  await settle(page, '/privacy/', phone);
  await page.evaluate(() => {
    const cover = document.createElement('div');
    cover.id = 'planted-cover';
    cover.style.cssText = 'position: fixed; inset: 0; z-index: 2147483647; background: rgb(0 0 0 / 0.01);';
    document.body.append(cover);
  });
  const covered = await obscuredFocusStops(page, 12);
  expect(covered.stops).toBe(clean.stops);
  expect(covered.obscured.length).toBe(covered.stops);
  expect(covered.obscured.length).toBeGreaterThan(clean.obscured.length);
});

test('focus detector reports a stop left outside the viewport sideways', async ({ page, trap }) => {
  await settle(page, '/privacy/', phone);
  await page.evaluate(() => {
    const link = document.createElement('a');
    link.href = '/';
    link.textContent = 'planted off screen';
    link.style.cssText = 'position: fixed; top: 100px; left: 2000px;';
    document.body.prepend(link);
  });
  const result = await obscuredFocusStops(page, 3);
  expect(result.obscured.some((line) => line.includes('planted off screen') && line.includes('off screen'))).toBe(true);
});

test('gold-area detector separates a gold screen from a night one', async ({ page, trap }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // A blank document: this measures the detector, not a page of the site.
  const paint = (css: string) =>
    page.setContent(`<body style="margin:0"><div style="position:fixed;inset:0;${css}"></div></body>`);
  await paint('background:#FFC21A');
  expect((await goldShare(page)).share).toBeGreaterThan(0.99);
  await paint('background:#E1A51D');
  expect((await goldShare(page)).share).toBeGreaterThan(0.99);
  await paint('background:#102733');
  expect((await goldShare(page)).share).toBe(0);
  await paint('background:#F2F7F9');
  expect((await goldShare(page)).share).toBe(0);
  // A tenth of the screen in gold on night reads as a tenth.
  await paint('background:linear-gradient(#E1A51D 0 10%, #102733 10% 100%)');
  const { share: tenth, pixels } = await goldShare(page);
  expect(pixels).toBe(390 * 844);
  expect(tenth).toBeGreaterThan(0.09);
  expect(tenth).toBeLessThan(0.11);
});

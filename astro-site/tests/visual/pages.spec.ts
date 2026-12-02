import fs from 'node:fs';
import { PNG } from 'pngjs';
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

const strict = process.env.VISUAL_STRICT === '1';
// How far a channel may move inside a resampled raster image in strict mode.
// Measured: the browser's downscale of a photograph varies by up to 5 levels of
// 255 from one run to the next, with nothing about the page having changed.
const RESAMPLED_IMAGE_TOLERANCE = 8;
// And inside an element with a backdrop filter. Measured: a blurred, translucent
// card composites to values one level apart from run to run.
const BACKDROP_FILTER_TOLERANCE = 1;

for (const { route, width, height } of allVisualCells()) {
  test(`screenshot ${route.slug} @${width}`, async ({ page, trap }, testInfo) => {
    const name = `${route.slug}-${width}.png`;
    const options = {
      fullPage: own(testInfo.project.name, testInfo.title)!.fullPage,
      mask: (route.mask ?? []).map((selector) => page.locator(selector)),
    };
    // In strict mode the baseline must already exist. Checked first, because
    // the matcher below would otherwise write this render as the missing
    // baseline, and a second run would compare the page with itself.
    const baselineFile = testInfo.snapshotPath(name);
    if (strict) expect(fs.existsSync(baselineFile), `strict mode needs a baseline at ${baselineFile}`).toBe(true);
    await settle(page, route.path, { width, height });
    if (route.prepare) await page.evaluate(route.prepare);
    // A long page takes seconds to capture twice, which the stability check needs.
    await expect(page).toHaveScreenshot(name, { ...options, timeout: 30_000 });

    // Strict mode is the proof for a change that claims to move no pixel.
    // toHaveScreenshot compares with pixelmatch, which leaves out pixels it
    // classes as antialiasing even at threshold 0, so a changed glyph edge can
    // pass it. Here the two images are decoded and compared channel by channel.
    //
    // Every pixel must be identical, with two measured exceptions, each
    // confined to the box of the element that causes it. The allowance covers
    // everything drawn inside that box, the element's own text included, so
    // a change of one level confined to a blurred card would pass. That limit
    // is stated in TESTING.md, not hidden.
    //  - a raster image the browser has resampled (a photograph drawn smaller
    //    than its file): that downscale is not bit-stable between runs;
    //  - an element with a backdrop filter: its blur composites one level
    //    apart between runs.
    // Everything else (text, colour, borders, layout, vector art) gets no
    // allowance at all.
    if (strict) {
      const baseline = PNG.sync.read(fs.readFileSync(baselineFile));
      const actual = PNG.sync.read(await page.screenshot({ ...options, animations: 'disabled', caret: 'hide', scale: 'css' }));
      expect([actual.width, actual.height], 'image size').toEqual([baseline.width, baseline.height]);

      const resampled = await page.evaluate(() =>
        [...document.images]
          .filter((image) => {
            const box = image.getBoundingClientRect();
            const vector = /\.svg(\?|#|$)/i.test(image.currentSrc) || image.currentSrc.startsWith('data:image/svg');
            // Drawn smaller than its file: the case that was measured to vary.
            return box.width > 0 && box.height > 0 && !vector && image.naturalWidth > Math.ceil(box.width);
          })
          .map((image) => {
            const box = image.getBoundingClientRect();
            return [Math.floor(box.left + scrollX), Math.floor(box.top + scrollY), Math.ceil(box.right + scrollX), Math.ceil(box.bottom + scrollY)];
          }),
      );
      const filtered = await page.evaluate(() =>
        [...document.querySelectorAll('*')]
          .filter((element) => {
            const style = getComputedStyle(element) as CSSStyleDeclaration & { webkitBackdropFilter?: string };
            const value = style.backdropFilter || style.webkitBackdropFilter || 'none';
            return value !== 'none';
          })
          .map((element) => {
            const box = element.getBoundingClientRect();
            return [Math.floor(box.left + scrollX), Math.floor(box.top + scrollY), Math.ceil(box.right + scrollX), Math.ceil(box.bottom + scrollY)];
          }),
      );
      const within = (boxes: number[][], x: number, y: number) =>
        boxes.some(([left, top, right, bottom]) => x >= left && x < right && y >= top && y < bottom);

      let exact = 0;
      let photo = 0;
      let blended = 0;
      let worst = 0;
      const box = [Infinity, Infinity, -1, -1];
      for (let y = 0; y < baseline.height; y += 1) {
        for (let x = 0; x < baseline.width; x += 1) {
          const i = (y * baseline.width + x) * 4;
          const delta = Math.max(
            Math.abs(baseline.data[i] - actual.data[i]),
            Math.abs(baseline.data[i + 1] - actual.data[i + 1]),
            Math.abs(baseline.data[i + 2] - actual.data[i + 2]),
            Math.abs(baseline.data[i + 3] - actual.data[i + 3]),
          );
          if (delta === 0) continue;
          if (delta <= RESAMPLED_IMAGE_TOLERANCE && within(resampled, x, y)) {
            photo += 1;
            continue;
          }
          if (delta <= BACKDROP_FILTER_TOLERANCE && within(filtered, x, y)) {
            blended += 1;
            continue;
          }
          exact += 1;
          worst = Math.max(worst, delta);
          box[0] = Math.min(box[0], x);
          box[1] = Math.min(box[1], y);
          box[2] = Math.max(box[2], x);
          box[3] = Math.max(box[3], y);
        }
      }
      testInfo.annotations.push({
        type: 'strict',
        description: `${exact} pixels differ outside the allowances; ${photo} inside resampled images within ${RESAMPLED_IMAGE_TOLERANCE} levels; ${blended} inside backdrop-filter elements within ${BACKDROP_FILTER_TOLERANCE} level`,
      });
      expect(
        exact,
        `pixels of ${name} that differ from the baseline (worst channel difference ${worst}, in the box x ${box[0]}-${box[2]}, y ${box[1]}-${box[3]})`,
      ).toBe(0);
    }
  });
}

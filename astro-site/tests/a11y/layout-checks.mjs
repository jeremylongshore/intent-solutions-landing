// Scripted layout and structure checks (WCAG 1.4.10, 1.4.4, 1.4.12, 1.4.11,
// 1.4.1, 2.5.8, 2.2.2, 1.3.1, 2.4.2, 2.4.6 structure, 3.1.1, 2.4.5, 1.2.x facts).
//
// What it measures, per route in lib.mjs, in Chromium:
// - Reflow at 320 and 640 CSS px wide and at 1280 with the root font at 200%:
//   page-level horizontal scroll, elements that run past the viewport outside a
//   scroll container, elements that clip their own content (overflow hidden or
//   clip with scroll size larger than client size), and every scroll container
//   that actually scrolls sideways.
// - Text spacing (line-height 1.5, paragraphs 2em, letters 0.12em, words 0.16em,
//   all !important) at 1440 and 375: clipping elements and controls whose text
//   overflows their box.
// - Non-text contrast at rest: input, select, textarea, button, checkbox and
//   button-styled links, boundary (border, else fill) against the ground.
// - With reduced motion: computed scroll-behavior and every running animation or
//   transition shortly after load.
// - Targets under 24 by 24 CSS px at 375, split into inline text links (exempt
//   under 2.5.8), the estate bar and the rest.
// - Links inside running text without an underline, on either surface.
// - h1 count, skipped heading levels, main count, nav labels, lang, title.
// - The About film element's attributes.
//
// What it cannot see: overlap of text that does not overflow its own box,
// meaning lost in reflow, whether clipped content matters, perceived contrast
// of anti-aliased edges and images, real zoom (root font size stands in for
// text-only zoom; narrow widths stand in for page zoom), real phones.
// Run: see lib.mjs. Prints JSON to stdout.
import { chromium } from '@playwright/test';
import { BASE, ROUTES, newPage, open } from './lib.mjs';

const SPACING = '*{line-height:1.5!important;letter-spacing:0.12em!important;word-spacing:0.16em!important}p{margin-bottom:2em!important}';

const overflowScan = (page) =>
  page.evaluate(() => {
    const A = window.__a11y;
    const vw = document.documentElement.clientWidth;
    const scrollers = [], past = [], clipped = [];
    const scrolls = (n) => /(auto|scroll)/.test(getComputedStyle(n).overflowX);
    const kind = (n) => (n.closest('.is-estate-bar') ? 'estate-bar' : n.matches('pre, pre *, table, [class*="table"], [class*="table"] *') || n.querySelector('table, pre') ? 'table-or-code' : n.matches('[class*="figure"], [class*="diagram"]') ? 'figure' : 'other');
    for (const n of document.body.querySelectorAll('*')) {
      if (!A.visible(n)) continue;
      const cs = getComputedStyle(n);
      const r = n.getBoundingClientRect();
      if (scrolls(n) && n.scrollWidth > n.clientWidth + 1) scrollers.push({ sel: A.describe(n).sel, kind: kind(n), scrollWidth: n.scrollWidth, clientWidth: n.clientWidth });
      let inScroller = false;
      for (let p = n.parentElement; p && p !== document.body; p = p.parentElement) if (scrolls(p)) { inScroller = true; break; }
      if (!inScroller && (r.right > vw + 1 || r.left < -1) && !past.some((x) => x.node.contains(n))) past.push({ node: n, sel: A.describe(n).sel, left: Math.round(r.left), right: Math.round(r.right), estateBar: Boolean(n.closest('.is-estate-bar')) });
      const clipsX = /(hidden|clip)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 1;
      const clipsY = /(hidden|clip)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1;
      if ((clipsX || clipsY) && r.width > 2 && r.height > 2) clipped.push({ sel: A.describe(n).sel, text: A.describe(n).text, axis: (clipsX ? 'x' : '') + (clipsY ? 'y' : ''), scroll: [n.scrollWidth, n.scrollHeight], client: [n.clientWidth, n.clientHeight], estateBar: Boolean(n.closest('.is-estate-bar')) });
    }
    return {
      pageScrollX: document.documentElement.scrollWidth > vw + 1 ? document.documentElement.scrollWidth : 0,
      past: past.map(({ node, ...x }) => x),
      clipped,
      scrollers,
    };
  });

const controlsEscaping = (page) =>
  page.evaluate(() => {
    const A = window.__a11y;
    return [...document.querySelectorAll('a.button, button, summary, .site-nav a, .nav-cta, [class*="btn"], footer a')]
      .filter(A.visible)
      .filter((n) => n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1)
      .filter((n) => /(hidden|clip)/.test(getComputedStyle(n).overflow) || n.clientWidth > 0)
      .map((n) => ({ sel: A.describe(n).sel, text: A.describe(n).text, overflow: getComputedStyle(n).overflow, scroll: [n.scrollWidth, n.scrollHeight], client: [n.clientWidth, n.clientHeight], estateBar: Boolean(n.closest('.is-estate-bar')) }));
  });

const nonText = (page) =>
  page.evaluate(() => {
    const A = window.__a11y;
    const out = [];
    for (const n of document.querySelectorAll('input:not([type=hidden]):not([hidden]), select, textarea, button, a.button, [class*="btn-"]')) {
      if (!A.visible(n)) continue;
      const cs = getComputedStyle(n);
      const g = A.ground(n.parentElement).rgb;
      const bw = parseFloat(cs.borderTopWidth) || 0;
      const borderRatio = bw > 0 ? A.ratio(A.over(A.rgba(cs.borderTopColor), g.concat(1)), g) : null;
      const fill = A.rgba(cs.backgroundColor);
      const fillRatio = fill[3] > 0 ? A.ratio(A.over(fill, g.concat(1)), g) : null;
      const best = Math.max(borderRatio || 0, fillRatio || 0);
      out.push({ sel: A.describe(n).sel, text: A.describe(n).text, type: n.type || n.className, surface: A.describe(n).surface, border: `${bw}px ${A.hex(A.rgba(cs.borderTopColor))}`, fill: A.hex(fill), ground: A.hex(g), borderRatio, fillRatio, best, estateBar: Boolean(n.closest('.is-estate-bar')) });
    }
    return out;
  });

const structure = (page) =>
  page.evaluate(() => {
    const A = window.__a11y;
    const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((h) => A.visible(h) || h.closest('details'));
    const skips = [];
    let prev = 0;
    for (const h of hs) {
      const l = +h.tagName[1];
      if (prev && l > prev + 1) skips.push(`h${prev} -> h${l} "${h.innerText.trim().slice(0, 40)}"`);
      prev = l;
    }
    const running = [...document.querySelectorAll('main p a, main li a, main dd a, main td a, main blockquote a, main figcaption a, footer p a')]
      .filter(A.visible)
      .filter((a) => {
        const block = a.closest('p, li, dd, td, blockquote, figcaption');
        return block && block.innerText.replace(a.innerText, '').trim().length > 0;
      })
      .filter((a) => !getComputedStyle(a).textDecorationLine.includes('underline'))
      .map((a) => ({ sel: A.describe(a).sel, text: A.describe(a).text, surface: A.describe(a).surface, color: getComputedStyle(a).color }));
    const runningTotal = [...document.querySelectorAll('main p a, main li a, main dd a, main td a, main blockquote a, main figcaption a, footer p a')].filter(A.visible).length;
    const generic = [...document.querySelectorAll('a')].filter(A.visible).map((a) => a.innerText.trim().toLowerCase()).filter((t) => /^(here|click here|read more|more|learn more|link)$/.test(t));
    return {
      lang: document.documentElement.lang,
      title: document.title,
      h1: document.querySelectorAll('h1').length,
      skips,
      main: document.querySelectorAll('main').length,
      navs: [...document.querySelectorAll('nav')].map((n) => n.getAttribute('aria-label') || (n.getAttribute('aria-labelledby') && document.getElementById(n.getAttribute('aria-labelledby'))?.innerText) || null),
      footerLinks: document.querySelectorAll('footer a').length,
      siteMapLink: [...document.querySelectorAll('footer a')].some((a) => /site map/i.test(a.innerText)),
      runningLinksNotUnderlined: running,
      runningLinksChecked: runningTotal,
      genericLinkText: generic,
      titleAttrs: [...document.querySelectorAll('[title]')].map((n) => `${n.tagName.toLowerCase()}: ${n.getAttribute('title').slice(0, 40)}`),
      tooltips: document.querySelectorAll('[role=tooltip]').length,
      video: [...document.querySelectorAll('video')].map((v) => ({ controls: v.controls, autoplay: v.autoplay, muted: v.muted, loop: v.loop, preload: v.preload, tracks: [...v.querySelectorAll('track')].map((t) => t.kind), describedBy: v.getAttribute('aria-describedby') })),
      audio: document.querySelectorAll('audio').length,
      autoplayMedia: [...document.querySelectorAll('video[autoplay], audio[autoplay]')].length,
    };
  });

const targets = (page) =>
  page.evaluate(() => {
    const A = window.__a11y;
    const small = [];
    for (const n of document.querySelectorAll('a[href], button, input:not([type=hidden]):not([hidden]), select, textarea, summary, [role=button], [tabindex]:not([tabindex="-1"])')) {
      if (!A.visible(n)) continue;
      const r = n.getBoundingClientRect();
      if (r.width >= 24 && r.height >= 24) continue;
      const cs = getComputedStyle(n);
      const block = n.closest('p, li, dd, td, figcaption, blockquote');
      const inline = cs.display === 'inline' && block && block.innerText.replace(n.innerText, '').trim().length > 0;
      small.push({ sel: A.describe(n).sel, text: A.describe(n).text, w: Math.round(r.width), h: Math.round(r.height), inline, estateBar: Boolean(n.closest('.is-estate-bar')) });
    }
    return small;
  });

const motion = (page) =>
  page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 150));
    const A = window.__a11y;
    return {
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      running: document.getAnimations().map((a) => ({
        type: a.constructor.name,
        name: a.animationName || a.transitionProperty || '',
        duration: a.effect?.getComputedTiming().duration,
        iterations: a.effect?.getComputedTiming().iterations,
        target: a.effect?.target ? A.describe(a.effect.target)?.sel || a.effect.target.tagName : null,
      })),
    };
  });

const browser = await chromium.launch();
const results = [];
for (const [slug, path] of ROUTES) {
  const r = { slug };
  const run = async (opts, fn) => {
    const { context, page } = await newPage(browser, opts);
    try {
      return await fn(page);
    } catch (e) {
      return { error: String(e).slice(0, 300) };
    } finally {
      await context.close();
    }
  };
  r.reflow320 = await run({ width: 320, height: 256 }, async (p) => { await open(p, path); return overflowScan(p); });
  r.reflow640 = await run({ width: 640, height: 512 }, async (p) => { await open(p, path); return overflowScan(p); });
  r.font200 = await run({ width: 1280, height: 800 }, async (p) => {
    await open(p, path);
    await p.addStyleTag({ content: 'html{font-size:200%!important}' });
    await p.waitForTimeout(200);
    return overflowScan(p);
  });
  for (const w of [1440, 375]) {
    r[`spacing${w}`] = await run({ width: w, height: w === 375 ? 667 : 900 }, async (p) => {
      await open(p, path);
      await p.addStyleTag({ content: SPACING });
      await p.waitForTimeout(200);
      const scan = await overflowScan(p);
      return { clipped: scan.clipped, pageScrollX: scan.pageScrollX, controls: await controlsEscaping(p) };
    });
    r[`nonText${w}`] = await run({ width: w, height: w === 375 ? 667 : 900 }, async (p) => { await open(p, path); return nonText(p); });
    r[`structure${w}`] = await run({ width: w, height: w === 375 ? 667 : 900 }, async (p) => { await open(p, path); return structure(p); });
  }
  r.targets375 = await run({ width: 375, height: 667 }, async (p) => { await open(p, path); return targets(p); });
  r.reducedMotion = await run({ width: 1440, height: 900, reducedMotion: 'reduce' }, async (p) => {
    await p.goto(BASE + path, { waitUntil: 'load' });
    return motion(p);
  });
  r.motionDefault = await run({ width: 1440, height: 900 }, async (p) => {
    await p.goto(BASE + path, { waitUntil: 'load' });
    return motion(p);
  });
  results.push(r);
}
await browser.close();
process.stdout.write(JSON.stringify(results, null, 1));

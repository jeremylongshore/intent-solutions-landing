// Scripted keyboard walk and phone-menu checks (WCAG 2.1.1, 2.1.2, 2.4.1, 2.4.3,
// 2.4.7, 2.4.11, 1.4.11 for focus indicators, 4.1.2 and 2.5.3 for the menu).
//
// What it proves, per route and viewport in lib.mjs:
// - Tab from the top reaches every stop and leaves the page; focus never sits
//   on one element for three presses; Shift+Tab walks back over the last stops.
// - The first stop is the skip link, and Enter on it moves focus into <main>.
// - Every stop's computed outline (style, width, colour) and the contrast of
//   that colour against the solid ground behind the outline (3:1 wanted).
// - Whether the focused element's box is on screen and whether five sample
//   points of it are covered by a fixed or sticky layer (navigation, open menu,
//   phone action bar).
// - At 375: the <details> menu opens with Enter and Space, its visible label and
//   accessible name, its expanded state, Escape closes it and returns focus,
//   tabbing past the last link closes it, a tap on the scrim closes it.
//
// What it cannot see: whether a person can perceive the indicator (thin gold on
// night, motion, zoom), focus indicators drawn other than by outline or
// box-shadow, what a screen reader announces, real phones (the 375 viewport is
// desktop Chromium at phone width, not an emulated device), grounds that are
// images. Transitions are switched off so styles are read at rest.
//
// Run: see lib.mjs. Prints JSON to stdout.
import { chromium } from '@playwright/test';
import { ROUTES, VIEWPORTS, newPage, open } from './lib.mjs';

const NO_TRANSITIONS = '*,*::before,*::after{transition-duration:0s!important;transition-delay:0s!important}';

async function focusInfo(page) {
  return page.evaluate(() => {
    const A = window.__a11y;
    const el = document.activeElement;
    const d = A.describe(el);
    if (!d) return null;
    const cs = getComputedStyle(el);
    const offset = parseFloat(cs.outlineOffset) || 0;
    // An outline with a non-negative offset is drawn outside the box, on the parent's ground.
    const g = A.ground(offset >= 0 && el.parentElement ? el.parentElement : el);
    const width = parseFloat(cs.outlineWidth) || 0;
    const hasOutline = cs.outlineStyle !== 'none' && width > 0;
    const oc = A.rgba(cs.outlineColor);
    const outlineRatio = hasOutline ? A.ratio(A.over(oc, g.rgb.concat(1)), g.rgb) : null;
    const r = el.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight;
    const pts = [
      [r.left + r.width / 2, r.top + r.height / 2],
      [r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2],
    ];
    let covered = 0, off = 0;
    const by = new Set();
    for (const [x, y] of pts) {
      if (x < 0 || y < 0 || x >= vw || y >= vh) { off++; continue; }
      const hit = document.elementFromPoint(x, y);
      if (!hit || hit === el || el.contains(hit) || hit.contains(el)) continue;
      covered++;
      let n = hit, layer = null;
      for (; n && n.nodeType === 1; n = n.parentElement) {
        const p = getComputedStyle(n).position;
        if (p === 'fixed' || p === 'sticky') { layer = A.describe(n)?.sel || n.tagName; break; }
      }
      by.add(layer || A.describe(hit)?.sel || hit.tagName);
    }
    const ctl = /^(input|select|textarea|button)$/.test(d.tag);
    let border = null;
    if (ctl) {
      const bw = parseFloat(cs.borderTopWidth) || 0;
      const pg = A.ground(el.parentElement).rgb;
      border = {
        width: bw,
        color: A.hex(A.rgba(cs.borderTopColor)),
        ratio: bw > 0 ? A.ratio(A.over(A.rgba(cs.borderTopColor), pg.concat(1)), pg) : null,
      };
    }
    return {
      ...d,
      outline: { style: cs.outlineStyle, width, color: A.hex(oc), alpha: oc[3], offset, ratio: outlineRatio, ground: A.hex(g.rgb), groundIsImage: g.image },
      boxShadow: cs.boxShadow === 'none' ? null : cs.boxShadow,
      textDecoration: cs.textDecorationLine,
      rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      onScreen: r.left >= -1 && r.top >= -1 && r.right <= vw + 1 && r.bottom <= vh + 1,
      samplesCovered: covered,
      samplesOffscreen: off,
      coveredBy: [...by],
      border,
      key: el.outerHTML.slice(0, 120) + '|' + Math.round(r.left + scrollX) + ',' + Math.round(r.top + scrollY),
    };
  });
}

// Wait until a focus-driven scroll (smooth on the home page) has come to rest.
async function rest(page) {
  let last = null;
  for (let i = 0; i < 40; i++) {
    const now = await page.evaluate(() => {
      const xs = [scrollX, scrollY];
      document.querySelectorAll('.is-estate-bar__inner, [class*="scroll"]').forEach((n) => xs.push(n.scrollLeft));
      return xs.join(',');
    });
    if (now === last) return;
    last = now;
    await page.waitForTimeout(60);
  }
}

async function walk(page) {
  const stops = [];
  // A native <video> keeps document focus while Tab moves among its own controls,
  // so the same element may repeat; 15 repeats is treated as stuck.
  let stuck = null, ended = 'limit', same = 0, maxRepeat = 0;
  for (let i = 0; i < 400; i++) {
    await page.keyboard.press('Tab');
    await rest(page);
    const f = await focusInfo(page);
    if (!f) { ended = 'left-document'; break; }
    if (stops.length && f.key === stops[0].key) { ended = 'wrapped-to-first'; break; }
    if (stops.length && f.key === stops[stops.length - 1].key) {
      maxRepeat = Math.max(maxRepeat, ++same);
      if (same >= 15) { stuck = f.sel; ended = 'stuck'; break; }
      continue;
    }
    same = 0;
    stops.push(f);
  }
  // Shift+Tab back over the last three stops.
  const back = [];
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Shift+Tab');
    await rest(page);
    back.push((await focusInfo(page))?.key || null);
  }
  const expected = stops.slice(-3).reverse().map((s) => s.key);
  const shiftTabOk = ended === 'left-document' ? back.every((k, i) => k === expected[i]) : null;
  return { stops, ended, stuck, maxRepeat, shiftTabOk, back: back.map((k) => k?.split('|')[0].slice(0, 60)) };
}

async function skipLink(page, path) {
  await open(page, path);
  await page.keyboard.press('Tab');
  const first = await focusInfo(page);
  const isSkip = await page.evaluate(() => {
    const el = document.activeElement;
    return { cls: el?.className || '', href: el?.getAttribute('href'), text: el?.innerText?.trim() };
  });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => {
    const el = document.activeElement;
    const main = document.querySelector('main');
    return { tag: el?.tagName.toLowerCase(), id: el?.id, inMain: Boolean(main && (el === main || main.contains(el))), hash: location.hash };
  });
  await page.keyboard.press('Tab');
  const next = await page.evaluate(() => {
    const el = document.activeElement;
    const main = document.querySelector('main');
    return { inMain: Boolean(main && main.contains(el)), text: el?.innerText?.trim().slice(0, 40) };
  });
  return { first: first && { sel: first.sel, text: first.text }, skip: isSkip, afterEnter: after, nextTabInMain: next };
}

async function axNode(page, selector) {
  const cdp = await page.context().newCDPSession(page);
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
  const n = nodes[0] || {};
  const prop = (name) => n.properties?.find((p) => p.name === name)?.value?.value;
  await cdp.detach();
  return { role: n.role?.value, name: n.name?.value, expanded: prop('expanded') ?? null };
}

async function menu(page, path) {
  const out = {};
  await open(page, path);
  const state = () => page.evaluate(() => {
    const d = document.querySelector('.mobile-menu');
    const s = d.querySelector('summary');
    const a = document.activeElement;
    return {
      open: d.open,
      label: s.innerText.trim(),
      focus: window.__a11y.describe(a)?.text || a?.tagName,
      focusOnSummary: a === s,
      focusVisible: a && a !== document.body ? window.__a11y.visible(a) : null,
    };
  });
  // Tab to the summary.
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement?.tagName === 'SUMMARY')) break;
  }
  out.closed = { ...(await state()), ax: await axNode(page, '.mobile-menu summary') };
  await page.keyboard.press('Enter');
  out.afterEnter = { ...(await state()), ax: await axNode(page, '.mobile-menu summary') };
  await page.keyboard.press('Tab');
  out.firstTabInOpenMenu = await state();
  await page.keyboard.press('Escape');
  out.afterEscape = await state();
  await page.keyboard.press(' ');
  out.afterSpace = { ...(await state()), ax: await axNode(page, '.mobile-menu summary') };
  const links = await page.locator('.mobile-panel a').count();
  for (let i = 0; i <= links; i++) await page.keyboard.press('Tab');
  out.tabPastLast = { links, ...(await state()) };
  // Open again with Enter from the summary, then tap the scrim low on the page.
  await page.locator('.mobile-menu summary').focus();
  await page.keyboard.press('Enter');
  const vh = page.viewportSize().height;
  await page.mouse.click(20, vh - 120);
  await page.waitForTimeout(100);
  out.afterScrimTap = await state();
  return out;
}

const browser = await chromium.launch();
const results = [];
for (const [width, height] of VIEWPORTS) {
  for (const [slug, path] of ROUTES) {
    const { context, page } = await newPage(browser, { width, height });
    await context.addInitScript(`addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(NO_TRANSITIONS)};document.head.append(s)})`);
    const entry = { slug, width };
    try {
      entry.skip = await skipLink(page, path);
      await open(page, path);
      const w = await walk(page);
      entry.count = w.stops.length;
      entry.ended = w.ended;
      entry.stuck = w.stuck;
      entry.maxRepeat = w.maxRepeat;
      entry.shiftTabOk = w.shiftTabOk;
      const bad = (s) => {
        const why = [];
        if (s.outline.ratio === null && !s.boxShadow) why.push('no outline or box-shadow');
        else if (s.outline.ratio !== null && s.outline.ratio < 3) why.push(`outline ${s.outline.color} on ${s.outline.ground} = ${s.outline.ratio}:1`);
        if (s.outline.ratio !== null && s.outline.width < 2) why.push(`outline ${s.outline.width}px`);
        if (s.outline.groundIsImage) why.push('ground is an image (ratio unreliable)');
        if (s.samplesOffscreen + s.samplesCovered >= 5) why.push(`entirely hidden (covered ${s.samplesCovered}, offscreen ${s.samplesOffscreen}) by ${s.coveredBy.join(',')}`);
        else if (s.samplesCovered > 0) why.push(`partly covered (${s.samplesCovered}/5) by ${s.coveredBy.join(',')}`);
        else if (!s.onScreen) why.push('box not fully on screen');
        return why;
      };
      entry.problems = w.stops.map((s, i) => ({ i, s, why: bad(s) })).filter((x) => x.why.length).map(({ i, s, why }) => ({ i, sel: s.sel, text: s.text, estateBar: s.estateBar, surface: s.surface, outline: s.outline, boxShadow: s.boxShadow, rect: s.rect, why }));
      entry.outlines = [...new Set(w.stops.map((s) => `${s.outline.style} ${s.outline.width}px ${s.outline.color} on ${s.outline.ground} = ${s.outline.ratio}`))];
      entry.controls = w.stops.filter((s) => s.border).map((s) => ({ sel: s.sel, text: s.text, focusedBorder: s.border, outlineRatio: s.outline.ratio }));
      if (width === 375) entry.menu = await menu(page, path);
    } catch (e) {
      entry.error = String(e).slice(0, 300);
    }
    results.push(entry);
    await context.close();
  }
}
await browser.close();
process.stdout.write(JSON.stringify(results, null, 1));

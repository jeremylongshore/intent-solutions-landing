// Shared helpers for the scripted accessibility checks in this directory
// (keyboard-walk.mjs, contact-form.mjs, layout-checks.mjs).
//
// The scripts run against a preview of the built site, inside the pinned
// Playwright container, and print JSON to stdout:
//
//   scripts/qa-container.sh bash -c "npm run preview -- --host 127.0.0.1 --port 4387 >/dev/null 2>&1 & \
//     until node -e \"fetch('http://127.0.0.1:4387/').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))\"; do sleep 1; done; \
//     node tests/a11y/keyboard-walk.mjs" > keyboard.json
//
// They measure what a script can see in Chromium. They are not a person with a
// keyboard, a screen reader, a phone or a magnifier, and a clean result is not
// WCAG conformance.

export const BASE = process.env.A11Y_BASE || 'http://127.0.0.1:4387';

export const ROUTES = [
  ['home', '/'],
  ['about', '/about/'],
  ['contact', '/contact/?door=outcome'],
  ['field-note', '/field-notes/a-dead-socket-is-not-a-dead-host/'],
  ['economics', '/estate/economics/'],
  ['economics-chapter', '/estate/economics/network-economy/'],
  ['bbb', '/bbb/'],
  ['projects', '/projects/'],
  ['privacy', '/privacy/'],
];

export const VIEWPORTS = [
  [1440, 900],
  [375, 667],
];

// Installed in every page before its own scripts. Colours are normalised by
// painting them on a canvas, so any CSS colour syntax Chromium returns
// (rgb, color(srgb ...), oklch) comes back as sRGB bytes.
export const PAGE_HELPERS = `
window.__a11y = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = (css) => {
    if (!css || css === 'transparent') return [0, 0, 0, 0];
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (top, bottom) => {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1);
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
  };
  // The solid colour behind an element: its own and its ancestors' backgrounds
  // composited over white. image is true when a background image sits in the
  // stack, in which case the colour is a guess.
  const ground = (el) => {
    const chain = [];
    let image = false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') image = true;
      chain.push(rgba(cs.backgroundColor));
    }
    let c = [255, 255, 255, 1];
    for (const layer of chain.reverse()) c = over(layer, c);
    return { rgb: c.slice(0, 3), image };
  };
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const describe = (el) => {
    if (!el || el === document.body || el === document.documentElement) return null;
    const text = (el.getAttribute('aria-label') || el.innerText || el.value || el.getAttribute('title') || '').replace(/\\s+/g, ' ').trim().slice(0, 50);
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\\s+/).filter((c) => !c.startsWith('astro-')).slice(0, 2).join('.') : '';
    const path = [];
    for (let n = el; n && n !== document.body && path.length < 3; n = n.parentElement) {
      const c = typeof n.className === 'string' ? n.className.trim().split(/\\s+/)[0] : '';
      path.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : c ? '.' + c : ''));
    }
    return {
      tag: el.tagName.toLowerCase(),
      sel: path.join(' > '),
      cls,
      href: el.getAttribute('href'),
      text,
      estateBar: Boolean(el.closest('.is-estate-bar')),
      surface: el.closest('[data-surface]')?.getAttribute('data-surface') || null,
    };
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && el.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) !== false;
  };
  return { rgba, over, lum, ratio, ground, hex, describe, visible };
})();
`;

export async function newPage(browser, { width, height, reducedMotion } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: reducedMotion || 'no-preference',
    isMobile: false,
  });
  await context.addInitScript(PAGE_HELPERS);
  const page = await context.newPage();
  return { context, page };
}

export async function open(page, path) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

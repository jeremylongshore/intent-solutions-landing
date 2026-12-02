import type { Page } from '@playwright/test';

// The measurements behind the layout and gold-area ratchets, kept apart from
// the specs so tests/support/detectors.spec.ts can prove each one fires on a
// planted defect. A detector that has never been seen to fail is not a gate.

/**
 * Elements that extend past the viewport sideways and are not inside their own
 * scroll or clip container. The page sets `overflow-x: clip`, so the usual
 * check (scrollWidth > clientWidth) cannot fail; this reads element boxes.
 */
export async function overflowingElements(page: Page): Promise<{ examined: number; offenders: string[] }> {
  return page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const describe = (element: Element) => {
      const id = element.id ? `#${element.id}` : '';
      const cls = typeof element.className === 'string' && element.className.trim()
        ? `.${element.className.trim().split(/\s+/).slice(0, 2).join('.')}`
        : '';
      return `${element.tagName.toLowerCase()}${id}${cls}`;
    };
    const contained = (element: Element) => {
      for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
        if (getComputedStyle(parent).overflowX !== 'visible') return true;
      }
      return false;
    };
    const out = new Set<Element>();
    let examined = 0;
    for (const element of document.body.querySelectorAll('*')) {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      examined += 1;
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || style.display === 'none') continue;
      if (box.right <= viewport + 1 && box.left >= -1) continue;
      // A fixed element is positioned against the viewport, so no ancestor's
      // scroll or clip container excuses it.
      if (style.position !== 'fixed' && contained(element)) continue;
      out.add(element);
    }
    // Report the outermost offender only; its children overflow because it does.
    const offenders = [...out]
      .filter((element) => !element.parentElement || !out.has(element.parentElement))
      .map((element) => {
        const box = element.getBoundingClientRect();
        return `${describe(element)} left=${Math.round(box.left)} right=${Math.round(box.right)} viewport=${viewport}`;
      });
    return { examined, offenders };
  });
}

/**
 * Tap targets smaller than 24 by 24 CSS px (the WCAG 2.5.8 AA minimum) and
 * smaller than 44 by 44 (the house target for anything a thumb must hit).
 * A link inside a sentence is exempt from the 24px count only, as the
 * criterion allows; it still counts against the 44px target.
 */
export async function smallTapTargets(page: Page): Promise<{ examined: number; small24: string[]; small44: string[] }> {
  return page.evaluate(() => {
    // "In a sentence" means running prose: an inline link whose parent is a
    // text element carrying words of its own, not a row of sibling links.
    const PROSE = new Set(['P', 'LI', 'TD', 'DD', 'BLOCKQUOTE', 'FIGCAPTION', 'SPAN', 'EM', 'STRONG', 'SMALL']);
    const inSentence = (element: Element) => {
      if (element.tagName !== 'A' || getComputedStyle(element).display !== 'inline') return false;
      const parent = element.parentElement;
      if (!parent || !PROSE.has(parent.tagName)) return false;
      const ownWords = [...parent.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => (node.textContent ?? '').trim())
        .join(' ');
      return ownWords.replace(/[^\p{L}\p{N}]/gu, '').length >= 8;
    };
    const small24: string[] = [];
    const small44: string[] = [];
    let examined = 0;
    const targets = document.querySelectorAll(
      'a[href], button, summary, select, input:not([type="hidden"]), textarea, [role="button"], [tabindex]:not([tabindex="-1"])',
    );
    for (const element of targets) {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (box.width === 0 || box.height === 0 || style.visibility === 'hidden' || (element as HTMLElement).hidden) continue;
      if (element.closest('details:not([open])') && element.tagName !== 'SUMMARY') continue;
      examined += 1;
      const label = `${element.tagName.toLowerCase()} "${(element.textContent ?? '').trim().slice(0, 40)}" ${Math.round(box.width)}x${Math.round(box.height)}`;
      if ((box.width < 24 || box.height < 24) && !inSentence(element)) small24.push(label);
      if (box.width < 44 || box.height < 44) small44.push(label);
    }
    return { examined, small24, small44 };
  });
}

/**
 * Tab through the page and list the stops where something else (sticky or
 * fixed chrome, usually) sits on top of the focused element, or the element is
 * left outside the viewport. WCAG 2.4.11, AA. It tests one point, the centre
 * of the element's first line box, so a person still has to confirm whether a
 * stop is entirely hidden.
 */
export async function obscuredFocusStops(page: Page, limit = 150): Promise<{ stops: number; tabbable: number; obscured: string[] }> {
  // How many stops a complete walk should make: every control a keyboard can
  // reach that is on the page right now.
  const tabbable = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('a[href], button, summary, select, input:not([type="hidden"]), textarea, [tabindex]:not([tabindex="-1"])')].filter(
      (element) =>
        element.getClientRects().length > 0 &&
        !element.hasAttribute('disabled') &&
        element.tabIndex >= 0 &&
        getComputedStyle(element).visibility !== 'hidden' &&
        !(element.closest('details:not([open])') && element.tagName !== 'SUMMARY'),
    ).length,
  );
  const obscured: string[] = [];
  let stops = 0;
  for (let i = 0; i < limit; i += 1) {
    await page.keyboard.press('Tab');
    const state = await page.evaluate(async () => {
      const element = document.activeElement as HTMLElement | null;
      if (!element || element === document.body) return { done: true };
      // The browser scrolls the focused element into view, and the page uses
      // smooth scrolling, so wait until the scroll position stops moving.
      for (let still = 0, last = -1; still < 3; ) {
        await new Promise((resolve) => setTimeout(resolve, 60));
        still = window.scrollY === last ? still + 1 : 0;
        last = window.scrollY;
      }
      // The first line box, not the bounding box: the centre of a link that
      // wraps over two lines can fall in the gap between them.
      const box = element.getClientRects()[0];
      if (!box || box.width === 0 || box.height === 0) return { done: false };
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const label = `${element.tagName.toLowerCase()} "${(element.textContent ?? '').trim().slice(0, 40)}" x=${Math.round(x)} y=${Math.round(y)}`;
      if (x < 0 || x >= window.innerWidth || y < 0 || y >= window.innerHeight) {
        return { done: false, covered: true, label: `${label} (off screen)` };
      }
      // The element itself or something inside it must be on top. An ancestor
      // on top means the point is not on the element at all.
      const top = document.elementFromPoint(x, y);
      const covered = !(top && (top === element || element.contains(top)));
      return { done: false, covered, label: covered ? `${label} (under ${top ? top.tagName.toLowerCase() : 'nothing'})` : label };
    });
    if (state.done) break;
    stops += 1;
    if (state.covered && state.label) obscured.push(state.label);
  }
  return { stops, tabbable, obscured };
}

/**
 * Share of the current viewport painted in the brand's yellow-gold family,
 * from 0 to 1. The family is defined by hue, so it covers the 2026-11-28
 * stripe yellow (#FFC21A) and the Night & Gold gold (#E1A51D) alike.
 */
export async function goldShare(page: Page): Promise<{ share: number; pixels: number }> {
  const shot = await page.screenshot({ animations: 'disabled', caret: 'hide', scale: 'css' });
  return page.evaluate(async (dataUrl) => {
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let gold = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const lightness = (max + min) / 2;
      const delta = max - min;
      if (delta < 0.05) continue;
      const saturation = delta / (1 - Math.abs(2 * lightness - 1));
      let hue = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
      hue = (hue * 60 + 360) % 360;
      if (hue >= 32 && hue <= 54 && saturation >= 0.6 && lightness >= 0.35 && lightness <= 0.75) gold += 1;
    }
    return { share: gold / (data.length / 4), pixels: data.length / 4 };
  }, `data:image/png;base64,${shot.toString('base64')}`);
}

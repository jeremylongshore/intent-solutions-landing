import { test as base, expect, type Page } from '@playwright/test';

/**
 * Hosts the site is allowed to call. Anything else fails the test that saw it.
 * Overpass is served from the site itself, so no font host is on this list.
 */
export const ALLOWED_EXTERNAL_HOSTS = new Set(['analytics.intentsolutions.io']);

export interface Trap {
  /** Problems seen so far: console errors, uncaught exceptions, failed or 4xx/5xx local requests. */
  problems: string[];
  /** External hosts the page tried to reach. */
  externalHosts: Set<string>;
  /** Accept problems matching this pattern (for example the 404 a not-found test asks for). */
  allow(pattern: RegExp): void;
}

function isLocal(url: URL): boolean {
  return url.hostname === '127.0.0.1' || url.hostname === 'localhost';
}

export const test = base.extend<{ trap: Trap }>({
  // Network policy. The suite must not depend on the internet or send analytics:
  //  - the site serves its own font, so there is nothing to replay;
  //  - every external request is answered with an empty 204 and recorded;
  //  - service workers are blocked in playwright.config.ts, so nothing can
  //    answer a request behind this policy's back.
  context: async ({ context }, use) => {
    const externalHosts = new Set<string>();
    (context as unknown as { __externalHosts: Set<string> }).__externalHosts = externalHosts;
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (isLocal(url) || url.protocol === 'data:' || url.protocol === 'blob:') return route.fallback();
      externalHosts.add(url.hostname);
      return route.fulfill({ status: 204, body: '' });
    });
    // WebSockets do not pass through route(), so they get their own rule: a
    // socket to another host is recorded and closed.
    await context.routeWebSocket(/.*/, (socket) => {
      const url = new URL(socket.url());
      if (isLocal(url)) {
        socket.connectToServer();
        return;
      }
      externalHosts.add(url.hostname);
      socket.close();
    });
    await use(context);
  },

  trap: async ({ page, context }, use) => {
    const problems: string[] = [];
    const allowed: RegExp[] = [];
    const record = (message: string) => {
      if (!allowed.some((pattern) => pattern.test(message))) problems.push(message);
    };
    page.on('console', (message) => {
      if (message.type() === 'error') record(`console.error: ${message.text()} (${message.location().url})`);
    });
    page.on('pageerror', (error) => record(`uncaught: ${error.message}`));
    page.on('requestfailed', (request) => {
      const failure = request.failure()?.errorText ?? 'failed';
      // A navigation away cancels in-flight requests; that is not a defect.
      if (failure.includes('ERR_ABORTED') || failure.includes('NS_BINDING_ABORTED') || failure.includes('cancelled')) return;
      record(`request failed: ${request.url()} (${failure})`);
    });
    page.on('response', (response) => {
      const url = new URL(response.url());
      if (isLocal(url) && response.status() >= 400) record(`HTTP ${response.status()}: ${url.pathname}`);
    });
    const externalHosts = (context as unknown as { __externalHosts: Set<string> }).__externalHosts;
    await use({ problems, externalHosts, allow: (pattern) => allowed.push(pattern) });
    expect(problems, 'console errors, uncaught exceptions and failed requests').toEqual([]);
    const unexpected = [...externalHosts].filter((host) => !ALLOWED_EXTERNAL_HOSTS.has(host));
    expect(unexpected, 'external hosts outside the allow-list in tests/support/fixtures.ts').toEqual([]);
  },
});

export { expect };

/**
 * Load a page and wait until it has stopped changing: fonts loaded, lazy
 * images fetched and decoded, React islands hydrated, scroll back at the top.
 */
export async function settle(page: Page, pathname: string, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  const response = await page.goto(pathname, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Lazy images only start loading near the viewport, and a fast scroll past
    // them is not a reliable trigger. Ask for all of them now.
    for (const image of document.images) image.loading = 'eager';
    // Walk the page once so anything that waits to be scrolled into view runs.
    // The site sets `scroll-behavior: smooth`; an instant scroll is asked for
    // by name, because a smooth scroll still running when this returns can
    // swallow the test's next click or blur a screenshot.
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // Wait for images that are going to load. One that is hidden at this width
    // (no layout box) or simply broken must not hang the test, so each wait is
    // capped; a broken image still fails the test through the request trap.
    const cap = (work: Promise<unknown>) => Promise.race([work, new Promise((resolve) => setTimeout(resolve, 8000))]);
    await Promise.all(
      [...document.images]
        .filter((image) => image.getClientRects().length > 0)
        .map((image) =>
          cap(
            image.complete
              ? image.decode().catch(() => null)
              : new Promise((resolve) => {
                  image.addEventListener('load', () => resolve(null), { once: true });
                  image.addEventListener('error', () => resolve(null), { once: true });
                }),
          ),
        ),
    );
    for (const video of document.querySelectorAll('video')) {
      video.pause();
      video.currentTime = 0;
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(null))));
  });
  // Back at the top and holding still before the caller acts.
  await page.waitForFunction(() => window.scrollY === 0);
  return response;
}

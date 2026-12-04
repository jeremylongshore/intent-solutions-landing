import { test, expect, settle } from '../support/fixtures';
import { ROUTES } from '../routes';

// What a visitor does: arrive, move around, ask for something, hit a dead link.
// Runs in every engine, including the emulated iPhone.

import type { TestInfo } from '@playwright/test';

const phone = { width: 390, height: 844 };
// The emulated iPhone keeps its own screen: a journey run there is a phone
// journey, and resizing it to a desktop width would make it a third desktop run.
const wide = (testInfo: TestInfo) => (testInfo.project.name === 'iphone-emulated' ? phone : { width: 1440, height: 900 });
const desktop = { width: 1440, height: 900 };

test('every representative route loads cleanly and names itself', async ({ page, trap }, testInfo) => {
  test.setTimeout(ROUTES.length * 30_000);
  for (const route of ROUTES) {
    const response = await settle(page, route.path, wide(testInfo));
    expect(response?.status(), route.path).toBe(200);
    await expect(page, route.path).toHaveTitle(/\S+/);
    await expect(page.locator('meta[name="description"]'), route.path).toHaveAttribute('content', /\S+/);
    expect(await page.locator('h1').count(), `${route.path} has exactly one h1`).toBe(1);
  }
  expect(trap.problems).toEqual([]);
});

test('desktop navigation reaches each primary destination', async ({ page, trap }, testInfo) => {
  test.skip(testInfo.project.name === 'iphone-emulated', 'desktop layout');
  test.setTimeout(240_000);
  await settle(page, '/', desktop);
  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  for (const [label, target] of [
    ['Explore', '/projects/'],
    ['The estate', '/estate/'],
    ['Field notes', '/field-notes/'],
    ['About', '/about/'],
  ] as const) {
    await settle(page, '/', desktop);
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    // Arrive before leaving. Navigating away while the destination is still
    // loading its scripts cancels them, and WebKit reports a cancelled module
    // import as a hydration error that no visitor would ever cause.
    await page.waitForLoadState('networkidle');
  }
  await settle(page, '/', desktop);
  await nav.getByRole('link', { name: 'Request an outcome' }).click();
  await expect(page).toHaveURL(/\/contact\/\?door=outcome$/);
  await page.waitForLoadState('networkidle');
  expect(trap.problems).toEqual([]);
});

test('phone menu opens, closes on Escape and navigates', async ({ page, trap }) => {
  await settle(page, '/', phone);
  const menu = page.locator('.mobile-menu');
  const toggle = menu.locator('summary');
  await expect(toggle).toBeVisible();
  // The control says what it will do: "Menu" while closed, "Close" while open.
  await expect(toggle).toHaveText('Menu');
  await toggle.click();
  await expect(menu).toHaveAttribute('open', '');
  await expect(toggle).toHaveText('Close');
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(toggle).toHaveText('Menu');
  await expect(toggle).toBeFocused();
  await toggle.click();
  await menu.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await page.waitForLoadState('networkidle');
  expect(trap.problems).toEqual([]);
});

test('phone quick action appears only while no primary button is on screen', async ({ page, trap }) => {
  await settle(page, '/', phone);
  const action = page.getByRole('navigation', { name: 'Quick action' });
  const primaryInView = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.button.primary')].some((button) => {
        if (button.closest('.mobile-outcome-action')) return false;
        const box = button.getBoundingClientRect();
        return box.width > 0 && box.bottom > 0 && box.top < innerHeight;
      }),
    );
  // One filled button in view at a time: at the top the hero's own button is
  // on screen, so the fixed bar must not repeat it.
  expect(await primaryInView(), 'the hero button is on the first screen').toBe(true);
  await expect(action).toBeHidden();
  // Scroll to the first place where no primary button is on screen. The bar
  // must be there, and it must lead to the request form.
  const step = 300;
  const limit = await page.evaluate(() => document.documentElement.scrollHeight);
  let found = false;
  for (let y = step; y < limit; y += step) {
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
    if (!(await primaryInView())) {
      found = true;
      break;
    }
  }
  expect(found, 'the homepage has a stretch with no primary button on screen').toBe(true);
  await expect(action).toBeVisible();
  await expect(action.getByRole('link', { name: 'Request an outcome' })).toHaveAttribute('href', '/contact/?door=outcome');
  // At the end of the page the closing block's own button is on screen again.
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(primaryInView).toBe(true);
  await expect(action).toBeHidden();
  expect(trap.problems).toEqual([]);
});

test('contact form refuses an empty request and says why', async ({ page, trap }, testInfo) => {
  await settle(page, '/contact/?door=outcome', wide(testInfo));
  let posted = false;
  await page.route('**/api/forms/contact', (route) => {
    posted = true;
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  const submit = page.locator('button.contact-submit');
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(page.locator('#name-error')).toBeVisible();
  await expect(page.locator('#email-error')).toBeVisible();
  await expect(page.locator('#message-error')).toBeVisible();
  await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
  // One polite summary, not three interrupting alerts; focus goes to the first
  // field that needs attention; each message is tied to its field.
  await expect(page.locator('.contact-summary')).toHaveText('3 fields need attention.');
  await expect(page.locator('#name')).toBeFocused();
  expect(await page.locator('#name').getAttribute('aria-describedby')).toContain('name-error');
  await expect(page.locator('#name-error')).toHaveText(/^Error: /);
  expect(await page.locator('form [role="alert"]').count(), 'field errors are not alerts').toBe(0);
  expect(posted, 'an invalid form must not be posted').toBe(false);
  expect(trap.problems).toEqual([]);
});

test('contact form sends a valid request once, as the form service expects it', async ({ page, trap }, testInfo) => {
  await settle(page, '/contact/?door=outcome', wide(testInfo));
  // The outcome door preselects the request type; the test does not choose it.
  await expect(page.locator('#interest')).toHaveValue('consulting');
  const message = 'We need invoices matched to purchase orders, checked against last quarter.';
  const requests: { method: string; type: string | undefined; body: Record<string, unknown> }[] = [];
  // Only the site's own form endpoint is answered. A post to the same path
  // on any other host is not mocked, so it would fail the network trap.
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  await page.route((url) => url.origin === origin && url.pathname === '/api/forms/contact', async (route) => {
    const request = route.request();
    requests.push({ method: request.method(), type: (await request.allHeaders())['content-type'], body: request.postDataJSON() ?? {} });
    // Answer the way the real service does: success only for the request it accepts.
    const body = request.postDataJSON() ?? {};
    const ok = request.method() === 'POST' && Boolean(body.name && body.email && body.message && body.interest);
    return route.fulfill({ status: ok ? 200 : 400, contentType: 'application/json', body: JSON.stringify({ ok }) });
  });
  await page.locator('#name').fill('Test Visitor');
  await page.locator('#email').fill('visitor@example.com');
  await page.locator('#message').fill(message);
  await page.locator('button.contact-submit').click();
  await expect(page.locator('.contact-confirmation')).toBeVisible();
  await expect(page.locator('.contact-confirmation')).toBeFocused();
  expect(requests.length, 'exactly one submission').toBe(1);
  expect(requests[0].method).toBe('POST');
  expect(requests[0].type).toContain('application/json');
  expect(requests[0].body).toMatchObject({
    name: 'Test Visitor',
    email: 'visitor@example.com',
    message,
    interest: 'consulting',
  });
  // The honeypot must not be sent with a value.
  expect(requests[0].body.website ?? '').toBe('');
  expect(new URL(page.url()).origin).toBe(origin);
  expect(trap.problems).toEqual([]);
});

test('an unknown address returns 404', async ({ page, trap }) => {
  trap.allow(/HTTP 404: \/this-route-does-not-exist/);
  trap.allow(/console\.error: Failed to load resource.*404/);
  const response = await page.goto('/this-route-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible();
});

// `astro preview` answers an unknown path with its own stock page. Production
// (Caddy handle_errors) serves dist/404.html, so that file is checked directly.
test('the not-found page offers a way back', async ({ page, trap }) => {
  trap.allow(/HTTP 404: \/404\.html/);
  trap.allow(/console\.error: Failed to load resource.*404/);
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  const main = page.locator('main');
  await expect(main.locator('a[href="/"]')).toBeVisible();
  await expect(main.locator('a[href="/site-map/"]')).toBeVisible();
  expect(await page.locator('meta[name="robots"]').getAttribute('content')).toMatch(/noindex/);
});

test('legal pages are published', async ({ page, trap }) => {
  for (const route of ['/privacy/', '/terms/', '/acceptable-use/', '/data-retention/']) {
    const response = await page.goto(route);
    expect(response?.ok(), route).toBeTruthy();
    await expect(page.locator('h1'), route).toBeVisible();
  }
  expect(trap.problems).toEqual([]);
});

test('analytics is configured for the estate hosts', async ({ page, trap }) => {
  await page.goto('/');
  await expect(page.locator('script[data-website-id]')).toHaveAttribute('data-domains', /oma\.intentsolutions\.io/);
  expect(trap.problems).toEqual([]);
});

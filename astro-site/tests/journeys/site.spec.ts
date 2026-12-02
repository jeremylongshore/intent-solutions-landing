import { test, expect, settle } from '../support/fixtures';
import { ROUTES } from '../routes';

// What a visitor does: arrive, move around, ask for something, hit a dead link.
// Runs in every engine, including the emulated iPhone.

const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };

test('every representative route loads cleanly and names itself', async ({ page, trap }) => {
  test.setTimeout(ROUTES.length * 30_000);
  for (const route of ROUTES) {
    const response = await settle(page, route.path, desktop);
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
  }
  await settle(page, '/', desktop);
  await nav.getByRole('link', { name: 'Request an outcome' }).click();
  await expect(page).toHaveURL(/\/contact\/\?door=outcome$/);
  expect(trap.problems).toEqual([]);
});

test('phone menu opens, closes on Escape and navigates', async ({ page, trap }) => {
  await settle(page, '/', phone);
  const menu = page.locator('.mobile-menu');
  const toggle = menu.locator('summary');
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(menu).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(toggle).toBeFocused();
  await toggle.click();
  await menu.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  expect(trap.problems).toEqual([]);
});

test('phone quick action points at the request form', async ({ page, trap }) => {
  await settle(page, '/', phone);
  const action = page.getByRole('navigation', { name: 'Quick action' });
  await expect(action).toBeVisible();
  await expect(action.getByRole('link', { name: 'Request an outcome' })).toHaveAttribute('href', '/contact/?door=outcome');
  expect(trap.problems).toEqual([]);
});

test('contact form refuses an empty request and says why', async ({ page, trap }) => {
  await settle(page, '/contact/?door=outcome', desktop);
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
  await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
  expect(posted, 'an invalid form must not be posted').toBe(false);
  expect(trap.problems).toEqual([]);
});

test('contact form confirms a valid request without a real submission', async ({ page, trap }) => {
  await settle(page, '/contact/?door=outcome', desktop);
  let body: Record<string, unknown> | undefined;
  await page.route('**/api/forms/contact', (route) => {
    body = route.request().postDataJSON();
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.locator('#name').fill('Test Visitor');
  await page.locator('#email').fill('visitor@example.com');
  await page.locator('#message').fill('We need invoices matched to purchase orders, checked against last quarter.');
  const interest = page.locator('#interest');
  if ((await interest.inputValue()) === '') await interest.selectOption({ index: 1 });
  await page.locator('button.contact-submit').click();
  await expect(page.locator('.contact-confirmation')).toBeVisible();
  await expect(page.locator('.contact-confirmation')).toBeFocused();
  expect(body?.email).toBe('visitor@example.com');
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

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
    ['Services', '/services/'],
    ['Explore', '/projects/'],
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
  // A direct visit has no context to send.
  expect(requests[0].body.context).toBeUndefined();
  await expect(page.locator('.contact-context')).toHaveCount(0);
  expect(new URL(page.url()).origin).toBe(origin);
  expect(trap.problems).toEqual([]);
});

// Where the visitor came from travels with the request: a Tons of Skills pack page links to a
// service page, the service page's button leads to the form, and the form says what it will send.
test('a visitor arriving from a Tons of Skills pack carries that context to the request', async ({ page, trap }, testInfo) => {
  test.setTimeout(120_000);
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  const bodies: Record<string, unknown>[] = [];
  await page.route((url) => url.origin === origin && url.pathname === '/api/forms/contact', async (route) => {
    bodies.push(route.request().postDataJSON() ?? {});
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok' }) });
  });
  await settle(page, '/services/ai-coding-agent-enablement/?src=tos&art=pack&slug=supabase-pack&utm_source=tonsofskills&utm_campaign=services', wide(testInfo));
  const action = page.locator('main').getByRole('link', { name: 'Request an outcome' }).first();
  await expect(action).toHaveAttribute('href', '/contact/?door=outcome&svc=ai-coding-agent-enablement');
  await action.click();
  await expect(page).toHaveURL(/\/contact\/\?door=outcome&svc=ai-coding-agent-enablement$/);
  await page.waitForLoadState('networkidle');

  const about = page.locator('.contact-context');
  await expect(about).toBeVisible();
  await expect(about.locator('.contact-context-title')).toHaveText(
    'You are asking about AI coding agent enablement, after looking at the supabase-pack pack on Tons of Skills.',
  );
  await page.locator('#name').fill('Test Visitor');
  await page.locator('#email').fill('visitor@example.com');
  await page.locator('#message').fill('We want coding agents rolled out to twelve engineers with review gates.');
  await page.locator('button.contact-submit').click();
  await expect(page.locator('.contact-confirmation')).toBeVisible();
  expect(bodies.length, 'exactly one submission').toBe(1);
  expect(bodies[0].context).toEqual({
    v: 1,
    source_site: 'tonsofskills.com',
    artifact_type: 'pack',
    artifact_slug: 'supabase-pack',
    service: 'ai-coding-agent-enablement',
    utm_source: 'tonsofskills',
    utm_campaign: 'services',
  });
  expect(trap.problems).toEqual([]);
});

test('the visitor can remove the context, and a hostile link adds none', async ({ page, trap }, testInfo) => {
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  const bodies: Record<string, unknown>[] = [];
  await page.route((url) => url.origin === origin && url.pathname === '/api/forms/contact', async (route) => {
    bodies.push(route.request().postDataJSON() ?? {});
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok' }) });
  });
  // Values that are not catalog slugs or known sources are never shown or stored.
  await settle(page, '/contact/?door=outcome&svc=%3Cb%3Efree%20money%3C%2Fb%3E&src=evil&art=pack&slug=https%3A%2F%2Fevil.example', wide(testInfo));
  await expect(page.locator('#interest')).toHaveValue('consulting');
  await expect(page.locator('.contact-context')).toHaveCount(0);

  await settle(page, '/contact/?door=outcome&svc=legacy-rescue', wide(testInfo));
  const about = page.locator('.contact-context');
  await expect(about.locator('.contact-context-title')).toHaveText('You are asking about Legacy rescue.');
  await about.getByRole('button', { name: 'Remove this from my request' }).click();
  await expect(about).toHaveCount(0);
  // The link's key leaves the address, so a reload does not bring the context back.
  await expect(page).toHaveURL(/\/contact\/\?door=outcome$/);
  await page.locator('#name').fill('Test Visitor');
  await page.locator('#email').fill('visitor@example.com');
  await page.locator('#message').fill('We need a failing billing system stabilised before quarter end.');
  await page.locator('button.contact-submit').click();
  await expect(page.locator('.contact-confirmation')).toBeVisible();
  expect(bodies.length).toBe(1);
  expect(bodies[0].context).toBeUndefined();
  expect(trap.problems).toEqual([]);
});

test('a rate-limited request says so and keeps what the visitor typed', async ({ page, trap }, testInfo) => {
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  await page.route((url) => url.origin === origin && url.pathname === '/api/forms/contact', (route) =>
    route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: 'rate limited' }) }));
  trap.allow(/HTTP 429: \/api\/forms\/contact/);
  // Chromium and WebKit also log a refused request to the console; the form itself logs nothing.
  trap.allow(/console\.error: Failed to load resource.*429/);
  await settle(page, '/contact/?door=outcome', wide(testInfo));
  const message = 'We need invoices matched to purchase orders, checked against last quarter.';
  await page.locator('#name').fill('Test Visitor');
  await page.locator('#email').fill('visitor@example.com');
  await page.locator('#message').fill(message);
  await page.locator('button.contact-submit').click();
  const alert = page.locator('.contact-form [role="alert"]');
  await expect(alert).toContainText('You have sent several requests in the last hour');
  await expect(alert).not.toContainText('Something went wrong');
  await expect(page.locator('#message')).toHaveValue(message);
  await expect(page.locator('.contact-confirmation')).toHaveCount(0);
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

// The readiness assessment (/assessment/): five question steps, then context and contact.
// The form service is mocked on the site's own origin; nothing leaves the browser.
const ANSWERS = [[0, 1, 1], [1, 2, 1], [0, 0, 1], [2, 2, 3], [1, 1, 0]];

async function mockAssessmentPost(page: import('@playwright/test').Page, origin: string, status = 200) {
  const posts: Record<string, unknown>[] = [];
  await page.route((url) => url.origin === origin && url.pathname === '/api/forms/contact', async (route) => {
    posts.push(route.request().postDataJSON() ?? {});
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ ok: status === 200 }) });
  });
  return posts;
}

// Answer one question step with the keyboard only: Tab into each radio group, Space to
// choose the first answer, arrows to move to the intended one, then Tab to Next and Enter.
async function answerStepByKeyboard(page: import('@playwright/test').Page, values: number[]) {
  for (const value of values) {
    await page.keyboard.press('Tab');
    await expect(page.locator('input[type=radio]:focus')).toHaveCount(1);
    await page.keyboard.press('Space');
    for (let i = 0; i < value; i++) await page.keyboard.press('ArrowRight');
  }
  for (let i = 0; i < 4; i++) {
    if (await page.evaluate(() => document.activeElement?.textContent === 'Next')) break;
    await page.keyboard.press('Tab');
  }
  await expect(page.getByRole('button', { name: 'Next' })).toBeFocused();
  await page.keyboard.press('Enter');
}

async function fillAssessmentContact(page: import('@playwright/test').Page) {
  await page.locator('#assess-size').selectOption('50-249');
  await page.locator('#assess-role').selectOption('engineering-leader');
  await page.locator('#assess-goal').selectOption('automate-workflow');
  await page.locator('#assess-timeline').selectOption('now');
  await page.locator('#assess-name').fill('Test Visitor');
  await page.locator('#assess-email').fill('visitor@example.com');
  await page.locator('#assess-company').fill('Example Co');
}

test('assessment walks every step by keyboard and sends one lead', async ({ page, trap }, testInfo) => {
  test.setTimeout(90_000);
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  await settle(page, '/assessment/', wide(testInfo));
  const posts = await mockAssessmentPost(page, origin);
  const next = page.getByRole('button', { name: 'Next' });
  await expect(next).toBeEnabled();
  await page.locator('.assess-step-title').focus();
  for (const [index, values] of ANSWERS.entries()) {
    await expect(page.locator('.assess-progress')).toContainText(`Step ${index + 1} of 6`);
    await answerStepByKeyboard(page, values);
    // The new step's heading takes focus, so a screen reader hears where it is.
    await expect(page.locator('.assess-step-title')).toBeFocused();
  }
  await expect(page.locator('.assess-step-title')).toHaveText('About you and your company');
  // Reaching the last step must not submit it.
  await expect(page.locator('.contact-summary')).toHaveText('');
  expect(posts.length).toBe(0);
  await fillAssessmentContact(page);
  await page.getByRole('button', { name: 'See my result' }).click();
  const heading = page.locator('#assess-result-title');
  await expect(heading).toHaveText('Your stage: Piloting');
  await expect(heading).toBeFocused();
  await expect(page.locator('.assess-send')).toHaveText('We have your answers and will reply to visitor@example.com.');
  expect(posts.length, 'exactly one submission').toBe(1);
  expect(posts[0]).toMatchObject({ name: 'Test Visitor', email: 'visitor@example.com', company: 'Example Co', interest: 'consulting' });
  const message = String(posts[0].message);
  expect(message).toContain('source: assessment');
  expect(message).toContain('Stage: Piloting (overall 35/100)');
  expect(message).toContain('Scores: People 22, Process 44, Platform 11, Governance 78, Measurement 22');
  expect(message.length).toBeLessThanOrEqual(4000);
  expect(posts[0].website ?? '').toBe('');
  // Three opportunities, the goal's service first, each a live service page.
  const links = page.locator('.assess-opportunities a');
  await expect(links).toHaveCount(3);
  const hrefs = await links.evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')));
  expect(hrefs).toEqual(['/services/ai-workflows/', '/services/systems-integration/', '/services/ai-coding-agent-enablement/']);
  for (const href of hrefs) expect((await page.request.get(href!)).status(), href!).toBe(200);
  await expect(page.getByRole('link', { name: 'Book a readiness review (2 weeks)' })).toHaveAttribute('href', '/contact/?door=outcome');
  expect(trap.problems).toEqual([]);
});

test('assessment will not move on until every statement is answered', async ({ page, trap }, testInfo) => {
  await settle(page, '/assessment/', wide(testInfo));
  const next = page.getByRole('button', { name: 'Next' });
  await expect(next).toBeEnabled();
  await next.click();
  await expect(page.locator('.contact-summary')).toHaveText('3 answers need attention.');
  await expect(page.locator('input[name="people-1"]').first()).toBeFocused();
  await expect(page.locator('#people-1-error')).toHaveText(/^Error: /);
  await expect(page.locator('.assess-progress')).toContainText('Step 1 of 6');
  expect(trap.problems).toEqual([]);
});

test('assessment still shows the result when sending fails', async ({ page, trap }, testInfo) => {
  test.setTimeout(90_000);
  trap.allow(/HTTP 500: \/api\/forms\/contact/);
  trap.allow(/console\.error: (Failed to load resource.*500|Failed to send the assessment)/);
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  await settle(page, '/assessment/', wide(testInfo));
  const posts = await mockAssessmentPost(page, origin, 500);
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled();
  for (let step = 0; step < 5; step++) {
    const groups = page.locator('fieldset.assess-question');
    for (let i = 0; i < 3; i++) await groups.nth(i).locator('label.assess-option').nth(3).click();
    await page.getByRole('button', { name: 'Next' }).click();
  }
  await fillAssessmentContact(page);
  await page.getByRole('button', { name: 'See my result' }).click();
  await expect(page.locator('#assess-result-title')).toHaveText('Your stage: Operating');
  await expect(page.locator('.assess-send')).toContainText('We could not send your answers');
  await expect(page.locator('.assess-send a[href="mailto:support@intentsolutions.io"]')).toBeVisible();
  await expect(page.locator('.assess-bars li')).toHaveCount(5);
  expect(posts.length).toBe(1);
  expect(trap.problems).toEqual([]);
});

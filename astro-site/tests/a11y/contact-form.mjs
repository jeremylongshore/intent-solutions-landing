// Scripted contact form checks on /contact/?door=outcome (WCAG 3.3.1, 3.3.2,
// 3.3.3, 4.1.3, 1.3.5, 1.4.1 for the error cue, 2.4.3 for focus after submit).
//
// What it proves, at 1440x900 and 375x667 in Chromium:
// - An empty submit marks each required field aria-invalid, ties a message to it
//   through aria-describedby, shows a non-colour cue (border width change and an
//   icon), fills a role=status summary and moves focus to the first invalid field.
// - The text of each message, so a reader can judge whether it says what to do.
// - The autocomplete tokens on name, email, company and phone.
// - A valid submit against a mocked /api/forms/contact (no real request leaves
//   the browser; every call to that path is fulfilled locally and counted)
//   shows a role=status confirmation and where focus lands, and where it lands
//   after "Send another request".
// - A filled honeypot shows the confirmation without posting.
//
// What it cannot see: what a screen reader actually speaks and when, whether a
// person understands the messages, autofill behaviour of real browsers, the
// server's own errors. Run: see lib.mjs. Prints JSON to stdout.
import { chromium } from '@playwright/test';
import { VIEWPORTS, newPage, open } from './lib.mjs';

const PATH = '/contact/?door=outcome';

const snapshot = (page) =>
  page.evaluate(() => {
    const A = window.__a11y;
    const form = document.querySelector('form');
    const fields = [...form.querySelectorAll('input:not([hidden]), select, textarea')].map((el) => {
      const cs = getComputedStyle(el);
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      const described = ids.map((id) => document.getElementById(id)?.innerText.trim()).filter(Boolean);
      const errorEl = document.getElementById(el.id + '-error');
      const g = A.ground(el.parentElement).rgb;
      return {
        id: el.id,
        autocomplete: el.getAttribute('autocomplete'),
        required: el.getAttribute('aria-required'),
        invalid: el.getAttribute('aria-invalid'),
        describedBy: described,
        errorIcon: Boolean(errorEl?.querySelector('svg')),
        border: `${cs.borderTopWidth} ${A.hex(A.rgba(cs.borderTopColor))}`,
        borderRatio: A.ratio(A.over(A.rgba(cs.borderTopColor), g.concat(1)), g),
        label: el.labels?.[0]?.innerText.replace(/\s+/g, ' ').trim(),
      };
    });
    const status = [...document.querySelectorAll('[role=status], [role=alert], [aria-live]')].map((n) => ({
      role: n.getAttribute('role'),
      live: n.getAttribute('aria-live'),
      text: n.innerText.replace(/\s+/g, ' ').trim().slice(0, 160),
    }));
    const a = document.activeElement;
    return { fields, status, focus: { tag: a?.tagName.toLowerCase(), id: a?.id, role: a?.getAttribute('role'), text: a?.innerText?.trim().slice(0, 60) } };
  });

async function ready(page) {
  await open(page, PATH);
  await page.locator('button.contact-submit:not([disabled])').waitFor({ timeout: 15000 });
}

async function fillValid(page) {
  await page.fill('#name', 'Test Person');
  await page.fill('#email', 'test@example.com');
  const value = await page.$eval('#interest', (s) => [...s.options].find((o) => o.value)?.value);
  await page.selectOption('#interest', value);
  await page.fill('#message', 'A scripted accessibility check, not a real request.');
}

const browser = await chromium.launch();
const results = [];
for (const [width, height] of VIEWPORTS) {
  const { context, page } = await newPage(browser, { width, height });
  const posted = [];
  await page.route('**/api/forms/contact', (route) => {
    posted.push(route.request().postData());
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  const r = { width };
  try {
    await ready(page);
    r.initial = await snapshot(page);
    await page.click('button.contact-submit');
    await page.waitForTimeout(400);
    r.emptySubmit = await snapshot(page);

    await page.fill('#email', 'not-an-email');
    await page.fill('#message', 'short');
    await page.click('button.contact-submit');
    await page.waitForTimeout(400);
    r.badValues = (await snapshot(page)).fields.map((f) => ({ id: f.id, invalid: f.invalid, describedBy: f.describedBy }));

    await ready(page);
    await fillValid(page);
    await page.click('button.contact-submit');
    await page.locator('.contact-confirmation').waitFor({ timeout: 5000 });
    await page.waitForTimeout(200);
    r.success = await snapshot(page).catch(async () => page.evaluate(() => {
      const c = document.querySelector('.contact-confirmation');
      const a = document.activeElement;
      return { confirmation: { role: c?.getAttribute('role'), text: c?.innerText.replace(/\s+/g, ' ').trim().slice(0, 200) }, focus: { tag: a?.tagName.toLowerCase(), cls: a?.className, role: a?.getAttribute('role'), focusIsConfirmation: a === c } };
    }));
    r.postsAfterValid = posted.length;
    await page.click('.contact-confirmation button');
    await page.waitForTimeout(300);
    r.afterSendAnother = await page.evaluate(() => ({ tag: document.activeElement?.tagName.toLowerCase(), id: document.activeElement?.id }));

    await ready(page);
    await fillValid(page);
    await page.$eval('input[name=website]', (el) => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(el, 'filled by autofill');
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const before = posted.length;
    await page.click('button.contact-submit');
    const shown = await page.locator('.contact-confirmation').waitFor({ timeout: 5000 }).then(() => true, () => false);
    r.honeypot = { confirmationShown: shown, posted: posted.length - before, focus: await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName) };
  } catch (e) {
    r.error = String(e).slice(0, 400);
  }
  results.push(r);
  await context.close();
}
await browser.close();
process.stdout.write(JSON.stringify(results, null, 1));

import AxeBuilder from '@axe-core/playwright';
import { test, expect, settle } from '../support/fixtures';

// axe on every state of the readiness assessment, which the route matrix cannot reach: the
// matrix loads /assessment/ and sees step 1 only. Here each later step, the step-1 error state
// and the result are scanned at a phone and a desktop width. New page, so no ratchet: any
// violation fails. A clean run is not WCAG conformance (see tests/TESTING.md).

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'measured once, in Chromium');
});

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const viewport of [{ width: 375, height: 667 }, { width: 1440, height: 900 }]) {
  test(`axe on every assessment state @${viewport.width}`, async ({ page, trap }, testInfo) => {
    test.setTimeout(120_000);
    const origin = new URL(testInfo.project.use.baseURL!).origin;
    await page.route((url) => url.origin === origin && url.pathname === '/api/forms/contact', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
    await settle(page, '/assessment/', viewport);
    const scan = async (state: string) => {
      const result = await new AxeBuilder({ page }).withTags(TAGS).include('.assess-panel').analyze();
      const found = result.violations.map((v) => `${state}: ${v.id} [${v.impact}] ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect(found, state).toEqual([]);
    };
    const next = page.getByRole('button', { name: 'Next' });
    await expect(next).toBeEnabled();
    await next.click();
    await expect(page.locator('.contact-summary')).not.toHaveText('');
    await scan('step 1 with errors');
    for (let step = 0; step < 5; step++) {
      if (step > 0) await scan(`step ${step + 1}`);
      const groups = page.locator('fieldset.assess-question');
      for (let i = 0; i < 3; i++) await groups.nth(i).locator('label.assess-option').nth((step + i) % 4).click();
      await next.click();
    }
    await scan('step 6');
    await page.getByRole('button', { name: 'See my result' }).click();
    await expect(page.locator('.contact-summary')).not.toHaveText('');
    await scan('step 6 with errors');
    await page.locator('#assess-size').selectOption('1-49');
    await page.locator('#assess-role').selectOption('business-owner');
    await page.locator('#assess-goal').selectOption('cut-saas');
    await page.locator('#assess-timeline').selectOption('exploring');
    await page.locator('#assess-name').fill('Test Visitor');
    await page.locator('#assess-email').fill('visitor@example.com');
    await page.locator('#assess-company').fill('Example Co');
    await page.getByRole('button', { name: 'See my result' }).click();
    await expect(page.locator('#assess-result-title')).toBeFocused();
    await scan('result');
    expect(trap.problems).toEqual([]);
  });
}

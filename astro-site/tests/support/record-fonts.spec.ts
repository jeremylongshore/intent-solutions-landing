import { test, settle } from './fixtures';
import { ROUTES } from '../routes';

// Records the Google Fonts responses into tests/fixtures/fonts.har so the rest
// of the suite renders the real Overpass files with no network. Run only when
// the font request changes:
//
//   RECORD_FONTS=1 npx playwright test tests/support/record-fonts.spec.ts --project=chromium --workers=1
//
// This is the one test that needs the internet. It goes away when the fonts are
// served from the site itself.

test('record font responses', async ({ page }, testInfo) => {
  test.skip(process.env.RECORD_FONTS !== '1', 'recording is opt-in');
  test.skip(testInfo.project.name !== 'chromium', 'one recording serves every engine');
  test.setTimeout(300_000);
  for (const route of ROUTES) {
    await settle(page, route.path, { width: 1440, height: 900 });
    await settle(page, route.path, { width: 390, height: 844 });
  }
});

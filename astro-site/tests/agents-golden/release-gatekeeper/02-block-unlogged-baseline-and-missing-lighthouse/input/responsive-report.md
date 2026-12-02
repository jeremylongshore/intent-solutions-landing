# Responsive report (simulated bundle)

Command: `npx playwright test tests/responsive` from `astro-site/`. Exit code 0.

| Check | 320 | 390 | 768 | 1440 |
|---|---|---|---|---|
| No horizontal page scroll | PASS | PASS | PASS | PASS |
| No clipped heading or button at 200% text | PASS | PASS | PASS | PASS |
| Touch targets at least 44 by 44 | PASS | PASS | PASS | n/a |
| Menu closes on anchor choice and Escape | PASS | PASS | n/a | n/a |
| Estate bar scrolls sideways, page does not | PASS | PASS | n/a | n/a |

> Tested in Playwright emulation only. WebKit emulation is not a real iPhone. Real-device
> behaviour (Safari toolbar resizing, safe areas, momentum scrolling, on-screen keyboard,
> actual touch accuracy) was not verified.

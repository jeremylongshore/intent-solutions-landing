# Screenshot baseline log

Every change to a file under `tests/visual/__screenshots__/` needs an entry here, in the same
pull request. `npm run check:baseline-log` fails the pre-deploy gate without one.

An entry says who authorised the change and why. "The test was failing" is not a reason: a
failing screenshot means the page changed, and the entry records that the change was intended.

Baselines are rendered only inside the pinned Playwright container (`scripts/design-qa.sh`).
A baseline produced any other way is invalid, whatever it looks like.

| Date | Pull request | What changed | Authorised by | Why |
|---|---|---|---|---|
| 2026-12-02 | #111 | First baseline: 62 screenshots of the site as built from `bc3c608`. 42 full pages (14 routes at 375, 768 and 1440 in Chromium) and 20 first screens (5 key routes at 390 and 1440 in Firefox and WebKit). Rendered in `mcr.microsoft.com/playwright:v1.65.1-noble`. | Jeremy Longshore (plan approved 2026-12-01) | Record today's site before any visual change, so the token refactor can be proven pixel-neutral and the redesign can be reviewed as a diff. |

# Screenshot baseline log

Every change to a file under `tests/visual/__screenshots__/` needs an entry here, in the same
pull request. `npm run check:baselines` fails the pre-deploy gate without one. Changing the
pinned `@playwright/test` version needs an entry too, because new browsers render differently
even when the images happen to match.

An entry says who authorised the change and why. "The test was failing" is not a reason: a
failing screenshot means the page changed, and the entry records that the change was intended.
Rows are never edited or removed; a correction is a new row.

Baselines are rendered only inside the pinned Playwright container (`scripts/design-qa.sh`).
A baseline produced any other way is invalid, whatever it looks like.

| Date | Pull request | What changed | Authorised by | Why |
|---|---|---|---|---|
| 2026-12-02 | #111 | First baseline: 65 screenshots of the site as built from `bc3c608`. 45 full pages (15 routes at 375, 768 and 1440 in Chromium) and 20 first screens (5 key routes at 390 and 1440 in Firefox and WebKit). Rendered in `mcr.microsoft.com/playwright:v1.65.1-noble`. | Jeremy Longshore (plan approved 2026-12-01) | Record today's site before any visual change, so the token refactor can be proven pixel-neutral and the redesign can be reviewed as a diff. |
| 2026-12-02 | #113 | All 65 screenshots regenerated for the Night & Gold redesign (night-led): every page changes ground, type colour, navigation, buttons, footer, team portraits and code blocks. Same matrix as the first baseline: 45 full pages (15 routes at 375, 768 and 1440 in Chromium) and 20 first screens (5 key routes at 390 and 1440 in Firefox and WebKit). Rendered in `mcr.microsoft.com/playwright:v1.65.1-noble`, Playwright version unchanged. | Jeremy Longshore (redesign direction delegated 2026-12-01: "pick what you think is best"; the choice is recorded in `000-docs/097`; the release merge is held for his go) | The pages changed on purpose. The redesign replaces the road-stripe look, in which one yellow covered 73.6% of the home first screen; the old baselines describe a site that no longer exists. |
| 2026-12-09 | #116 | The 3 alliance full-page screenshots (Chromium at 375, 768 and 1440) regenerated. Only the copy changed; the layout is the same. The page is longer because the answers were rewritten to match the Alliance Agreement v5 and Contractor MSA v6 drafts. Rendered in the pinned container (`scripts/design-qa.sh`); Playwright version unchanged. | Jeremy Longshore ("fiz our website oage language", 2026-12-09) | The copy changed on purpose: the page promised terms the current drafts do not contain. |
| 2026-12-10 | #117 | Services section. 6 new screenshots (services hub and the AI coding agent enablement page, Chromium at 375, 768 and 1440). Regenerated: every 1440 screenshot (the navigation gains Services and loses The estate, which stays in the footer), home at every width and browser (new hero headline, stats row, See our services action, What we do section), and about at 375 and 768 (footer gains Services). Rendered in the pinned container (`scripts/design-qa.sh`); Playwright version unchanged. | Jeremy Longshore ("i approve it all put intent solutions spin on what snowman does basically do the same thing", 2026-12-10) | The site gains a services section on purpose, positioned in `000-docs/100`. |
| 2026-12-10 | #118 | All 71 screenshots regenerated: the shared estate bar is removed from every Astro page of the company site, so each page loses the 45px strip above the navigation. How-it-works also gains a longer boundary line ("Not a job, and no guaranteed work."). Rendered in the pinned container (`scripts/design-qa.sh`); Playwright version unchanged. | Jeremy Longshore ("u think having two horizontalbars at teh top is extreme", 2026-12-10; decisions delegated: "act as gtm leader senior executive make thje decsinons") | One navigation bar on the buyer-facing site. Recorded as the December 10 addendum to `000-docs/088`. |

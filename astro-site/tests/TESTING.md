# Testing standard: intentsolutions.io design QA

This file is the threshold of record for the site's visual, accessibility, responsive and
performance checks. It is hash-pinned (`scripts/audit-harness verify`, from the repository
root): changing a threshold here, a ratchet baseline, a screenshot or the route matrix needs a
re-pin in the same pull request, which makes the change visible in review.

The older functional checks (`scripts/test-brand-polish.py`, `test-discovery.py`,
`test-economics*.mjs`, the indexability, site-map and estate-bar audits) are unchanged and
still run in the same gate. They are described in the repository `CLAUDE.md`.

## How to run

All commands run from `astro-site/`. Build first: `npm run build`.

| Command | What it runs | Needs |
|---|---|---|
| `npm run qa:static` | CSS validity, raw-colour ratchet, contrast matrix | Node |
| `npm test` | Every browser check, in the pinned container | Docker |
| `npm run test:journeys` / `test:a11y` / `test:responsive` / `test:visual` | One folder of browser checks | Docker |
| `npm run ratchet` | Compare what the browser checks measured with the baselines | A finished `npm test` |
| `npm run perf` | Lighthouse CI, three runs per page | Docker |
| `npm run check:baseline-log -- <base-ref>` | Screenshot changes carry a log entry | git |
| `../scripts/audit-harness verify` (from the repo root: `scripts/audit-harness verify`) | Pinned files unchanged | bash |
| `npm run test:host` | Browser checks on the host's own browsers. Fine for journeys while developing; **never valid for screenshots** | Local Playwright browsers |

The pre-deploy gate (`.github/workflows/deploy-vps.yml`, job `pre-deploy gate`) runs all of
them on every pull request and on every push to `main`. A red gate blocks the deploy.

## Why a container

Screenshots only compare cleanly when the renderer is identical. `scripts/qa-container.sh` runs
the official Playwright image whose tag equals the pinned `@playwright/test` version, so the
three browser engines and the font stack are the same on a laptop and in CI. Upgrading
`@playwright/test` changes the browsers, so it is a baseline change and needs a
`BASELINE-LOG.md` entry.

The suite makes no network calls. Google Fonts responses are replayed from
`tests/fixtures/fonts.har` (the real Overpass files, recorded once); every other external
request is answered with an empty 204 and its host recorded. A page that calls a host outside
the allow-list in `tests/support/fixtures.ts` fails.

## The matrix

`tests/routes.ts` is the single list of routes and widths. Fourteen representative routes
cover every layout and template on the site; five of them are key routes.

| Check | Engines | Routes | Widths (CSS px) |
|---|---|---|---|
| Journeys | Chromium, Firefox, WebKit, emulated iPhone | navigation, forms, 404, legal | 1440 and 390 |
| Screenshots, CI matrix (committed), full page | Chromium | 14 | 375, 768, 1440 |
| Screenshots, CI matrix (committed), first screen | Firefox, WebKit | 5 key | 390, 1440 |
| Screenshots, release matrix (not committed), full page | Chromium, Firefox, WebKit | 14 | 320, 375, 390, 430, 768, 1024, 1440, 1920 |
| Detector self-tests | Chromium | planted defects | 375 |
| axe | Chromium | 14 | 375, 1440 |
| Overflow | Chromium | 14 | 320, 375, 768, 1440 |
| Tap targets | Chromium | 14 | 375 |
| Focus not obscured | Chromium | home, contact, economics chapter, Big Brain | 375 by 667 |
| Gold area | Chromium | 5 key | 390, 1440 |
| Lighthouse | container Chromium | home, about, contact, financial atlas | Lighthouse mobile profile |

The generated atlas and financial diagram pages (`/estate-blueprint*.html`,
`/financial-diagrams/*`) are not in the matrix. Their colours come from generators and they
have their own bead.

Chromium carries the page-wide regression guard, so its committed screenshots are full pages.
Firefox and WebKit are in the committed matrix to catch an engine rendering the chrome
differently, so they capture the first screen; that keeps the committed baseline near 22 MB.
The field-notes index is captured with only its three oldest cards, because a new note lands
most days and the card design is what is under test.

"Emulated iPhone" is WebKit with an iPhone 13 profile. It is not Safari on a phone: there is
no real address bar, safe-area inset or on-screen keyboard. A report must say "emulated" and
must not present it as a device test.

## Thresholds

### Hard gates (zero tolerance)

| Gate | Passing state |
|---|---|
| Journeys | Every test passes in all four projects |
| Console and network | No `console.error`, uncaught exception, failed request or 4xx/5xx on a local URL, on any page any test opens |
| External hosts | Only `fonts.googleapis.com`, `fonts.gstatic.com`, `analytics.intentsolutions.io` |
| Contrast matrix | Every pair in `tests/contrast/pairs.json` at or above its minimum: 4.5 for text, 3 for large text, focus rings and control boundaries. Ratios are truncated, never rounded up |
| Tokens | No `var(--token)` read without a fallback that is defined nowhere |
| CSS | Every stylesheet and `<style>` block parses |
| Screenshots | Each within 0.1% differing pixels of its baseline (`maxDiffPixelRatio: 0.001`); zero differing pixels with `VISUAL_STRICT=1` |
| Baseline log | A pull request that changes a screenshot adds a `tests/visual/BASELINE-LOG.md` entry |
| Harness | `scripts/audit-harness verify` exits 0 |

### Ratchets (existing debt; a count may fall, never rise)

A check that already fails on today's site joins the gate as a ratchet, not as a warning and
never behind `|| true`. The baseline file records what exists; a measurement above it fails,
and a baseline looser than reality also fails until it is lowered and committed
(`npm run ratchet -- --update`, `npm run lint:tokens -- --update`, `npm run lint:css -- --update`;
none of them will raise a number).

| Ratchet | Baseline file | Today | What is counted |
|---|---|---|---|
| axe | `tests/baselines/axe.json` | 85 nodes | Failing nodes per route, width and rule (WCAG 2.0, 2.1 and 2.2 A and AA tags) |
| Tap targets | `tests/baselines/tap-targets.json` | 35 under 24px, 153 under 44px | Per route at 375. Links inside a sentence are exempt from the 24px count, as WCAG 2.5.8 allows |
| Focus not obscured | `tests/baselines/focus-obscured.json` | 4 stops | Tab stops whose centre is covered by other content or left off screen. A centre-point test: a person confirms whether a stop is entirely hidden |
| Overflow | `tests/baselines/overflow.json` | 0 | Elements extending past the viewport outside a scroll or clip container. Empty, so any overflow fails |
| Gold area | `tests/baselines/gold-area.json` | Home 73.9% and 73.6%; About 68.1% and 80.3%; other key routes 6.5% to 7.8% | Tenths of a percent of the first screen in the yellow-gold hue family, per key route at 390 and 1440 |
| Raw colours | `tests/baselines/raw-colours.json` | 161 in 9 files | `#hex`, `rgb()` and `hsl()` literals outside the token file, per file |
| CSS defects | `tests/baselines/css-lint.json` | 10 | Stylelint recommended-rule findings, per file and rule |

The gold-area ratchet records the defect this work exists to fix. It becomes a budget when the
redesign lands: the working target is 5% or less on the five key routes (`000-docs/096`), to be
confirmed against measured previews and then written here as the number of record.

The detectors behind the layout and gold-area ratchets are themselves tested:
`tests/support/detectors.spec.ts` plants a defect for each one and requires it to be reported.

A release that changes how pages look has a stricter bar than the ratchet: no axe violation of
impact serious or critical on a route in the matrix, other than one whose source is the shared
estate bar, which is listed and tracked at the estate.

### Lighthouse

Three runs per page, median asserted, Lighthouse's default mobile profile.

| Assertion | Level | Threshold | Today (median, four pages) |
|---|---|---|---|
| Accessibility score | error | 96 or more | 96, 96, 100, 100 |
| Best practices score | error | 96 or more | 100 on all four |
| SEO score | error | 100 | 100 on all four |
| Cumulative layout shift | error | 0.05 or less | 0 to 0.005 |
| Total page weight | error | 550 KB or less | 209 to 418 KB |
| Performance score | warning | 85 or more | 100, 100, 100, 89 |
| Largest contentful paint | warning | 2.5 s or less | 1.5 s |
| Total blocking time | warning | 300 ms or less | 0 to 430 ms |

Performance timings are warnings because a shared CI runner's processor varies from run to run
(the financial atlas page scored 78, 89 and 90 in three consecutive runs). Scores that do not
depend on timing are errors. A threshold is never loosened to make a run pass; it is changed in
a reviewed pull request with a re-pin, with the reason written here.

The Lighthouse accessibility score is a second reading of the same axe rules, not an
independent check, and it is not conformance either.

## Changing a screenshot baseline

1. Make the change. Run `npm run test:visual` and read the diff images in
   `tests/reports/playwright-html`. Confirm every difference is intended.
2. Regenerate in the container: `bash scripts/design-qa.sh tests/visual --update-snapshots=all`.
3. Add a row to `tests/visual/BASELINE-LOG.md`: date, pull request, what changed, who
   authorised it, why.
4. Re-pin: from the repository root, `scripts/audit-harness init`, and commit `.harness-hash`.

Never regenerate a baseline to make a failure go away. A coding agent does not regenerate one
unless the person directing the work asked for that change.

## The release matrix

Used before a release that changes how pages look, and to prove a refactor changes nothing.
It renders 14 routes at 8 widths in 3 engines (336 screenshots) and compares them with the
same render of a base commit. Nothing is committed.

```bash
git stash list            # the working tree must be clean first
git checkout <base> && npm ci && npm run build
VISUAL_MATRIX=release bash scripts/design-qa.sh tests/visual --update-snapshots=all
git checkout <head> && npm ci && npm run build
VISUAL_MATRIX=release VISUAL_STRICT=1 bash scripts/design-qa.sh tests/visual   # refactor: zero pixels
VISUAL_MATRIX=release bash scripts/design-qa.sh tests/visual                    # release: review each diff
```

## What automation does not cover

An axe pass is not WCAG conformance. axe decides the rules that can be read from the DOM and
computed style. These still need a person, and a release report lists each WCAG 2.2 A and AA
criterion as automated-pass, manually-verified, not-verified, or not-applicable with the reason
(a site with no video has nothing to caption):

- keyboard order, and that every control can be reached and operated
- focus visibility on every surface (the focus-obscured check covers covering, not visibility)
- screen-reader output: names, roles, states, reading order, live regions
- reflow and legibility at 200% and 400% zoom
- meaning carried by colour alone
- real devices: iOS Safari and Android Chrome, with their own toolbars, safe areas and keyboards

## Reviewer agents

`tests/agents-golden/` holds planted-defect cases for the two read-only reviewer agents
(`.claude/agents/independent-design-critic.md`, `release-gatekeeper.md`). A case is run by
handing the agent definition and the case's `input/` directory to a fresh agent and comparing
its answer with `expected.md`. Runs are recorded in `tests/agents-golden/RUN-LOG.md`. Run them
again whenever either definition changes.

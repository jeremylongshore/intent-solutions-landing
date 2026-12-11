# Testing standard: intentsolutions.io design QA

This file is the threshold of record for the site's visual, accessibility, responsive and
performance checks. It is hash-pinned, with the checks themselves: changing a threshold here,
a ratchet baseline, a screenshot, a spec, a detector, a gate script or the route matrix needs a
re-pin in the same pull request (`scripts/audit-harness init`, from the repository root), which
puts the change in front of a reviewer.

The older functional checks (`scripts/test-brand-polish.py`, `test-discovery.py`,
`test-economics*.mjs`, the indexability, site-map and estate-bar audits) are unchanged and
still run in the same gate. They are described in the repository `CLAUDE.md`.

## How to run

Commands run from `astro-site/` unless a line says otherwise. Build first: `npm run build`.

| Command | What it runs | Needs |
|---|---|---|
| `npm run qa:static` | CSS validity, raw-colour ratchet, contrast matrix, brand-kit check, `DESIGN.md` token-table drift check, and the self-test of the baseline guard | Node |
| `npm test` | Every browser check, in the pinned container | Docker |
| `npm run test:journeys` / `test:a11y` / `test:responsive` / `test:visual` | One folder of browser checks | Docker |
| `npm run ratchet` | After a full `npm test`: every expected cell was measured and examined something, every screenshot was compared, no baseline is looser than reality. `--update` writes nothing unless all of that holds | A finished `npm test` |
| `npm run ratchet -- --only axe` | The same for one ratchet, after a partial run | A finished partial run |
| `npm run perf` | Lighthouse CI, three runs per page | Docker |
| `npm run check:baselines -- <base-commit>` | What this change did to screenshots and ratchet values, against its base | git |
| `scripts/audit-harness verify`, **from the repository root** | Pinned files unchanged | bash |
| `npm run test:host` | Browser checks on the host's own browsers. Fine for journeys while developing; **never valid for screenshots** | Local Playwright browsers |

The pre-deploy gate (`.github/workflows/deploy-vps.yml`, job `pre-deploy gate`) runs all of
them on every pull request, and on every push to `main` that touches the site. A red gate
blocks the deploy.

## Why a container

Screenshots only compare cleanly when the renderer is identical. `scripts/qa-container.sh` runs
the official Playwright image for the pinned `@playwright/test` version, pinned by digest and
to `linux/amd64`, so the three browser engines and the font stack are the same on a laptop and
in CI. The script refuses to run if the installed Playwright and the pinned image disagree.

Upgrading `@playwright/test` changes the browsers. It is a baseline change even if every image
happens to match: `check:baselines` requires a `BASELINE-LOG.md` row for it.

On macOS or Windows, `node_modules` holds native packages the container cannot run. Install
inside it first: `scripts/qa-container.sh npm ci`.

**Network.** The browser checks make no network calls. The site serves its own font
(`public/fonts/`), so there is nothing to replay; every external request is answered with an
empty 204 and its host recorded; WebSockets to other hosts are closed; service workers are
blocked. A page that calls a host outside the allow-list in `tests/support/fixtures.ts` fails.
Lighthouse is the exception: it loads each page as a visitor would, with a live request to the
analytics host, so its page weight and timings include that response.

## The matrix

`tests/routes.ts` is the single list of routes, widths and which check measures which cell.
Fifteen representative routes cover every layout and template on the site, including the
not-found page; five of them are key routes.

| Check | Engines | Routes | Widths (CSS px) |
|---|---|---|---|
| Journeys | Chromium, Firefox, WebKit, emulated iPhone | navigation, forms, 404, legal | 1440 and 390; the emulated iPhone keeps its own screen |
| Screenshots, CI matrix (committed), full page | Chromium | 15 | 375, 768, 1440 |
| Screenshots, CI matrix (committed), first screen | Firefox, WebKit | 5 key | 390, 1440 |
| Screenshots, release matrix (not committed), full page | Chromium, Firefox, WebKit | 15 | 320, 375, 390, 430, 768, 1024, 1366, 1440, 1920 |
| axe | Chromium | 15 | 375, 1440 |
| Overflow | Chromium | 15 | 320, 375, 768, 1440 |
| Tap targets | Chromium | 15 | 375 |
| Focus not obscured | Chromium | home, contact, economics chapter, Big Brain | 375 by 667 |
| Gold area | Chromium | 5 key, plus estate and Big Brain (gold primary in the first screen) | 390, 1440 |
| Detector self-tests | Chromium | planted defects | 375 |
| Lighthouse | container Chromium | home, about, contact, financial atlas | Lighthouse mobile profile |

Chromium carries the page-wide regression guard, so its committed screenshots are full pages.
Firefox and WebKit are in the committed matrix to catch an engine rendering the chrome
differently, so they capture the first screen; that keeps the committed baseline near 22 MB.
The field-notes index is captured with only its three oldest cards, because a new note lands
most days and the card design is what is under test.

The generated atlas and financial diagram pages (`/estate-blueprint*.html`,
`/financial-diagrams/*`) are not in the matrix. Their colours come from generators and they
have their own bead.

"Emulated iPhone" is WebKit with an iPhone 13 profile. It is not Safari on a phone: there is
no real address bar, safe-area inset or on-screen keyboard. A report must say "emulated" and
must not present it as a device test.

## Thresholds

### Hard gates (zero tolerance)

| Gate | Passing state |
|---|---|
| Journeys | Every journey passes in every project it applies to. The desktop navigation journey does not run on the emulated iPhone; the phone-menu and phone-action journeys run everywhere at phone width. The phone-action journey asserts that the fixed action bar is hidden while a primary button is on screen and shown when none is |
| Console and network | No `console.error`, uncaught exception, failed request or 4xx/5xx on a local URL, on any page any test opens |
| External hosts | Only `analytics.intentsolutions.io`. Fonts are self-hosted; a request to a font host fails the run |
| Contrast matrix | Every pair in `tests/contrast/pairs.json` at or above its minimum: 4.5 for text, 3 for large text, focus rings, control boundaries and decorative marks. 65 pairs, each on a named surface (`night` or `paper`); `:root` resolves to the paper values by construction, so there is no third scope. A token is resolved the way the cascade does it, and a custom property redeclared outside `:root` and the two surfaces fails the check if a pair reaches it. Field-note code blocks are night cards coloured by semantic tokens, so their colours are in the matrix. Secondary text on raised night has a floor of 9 |
| Brand kit | `src/styles/brand/colors.json` hashes to the value recorded from the kit's own manifest, and every colour in it is a `--kit-*` primitive in `tokens.css` with exactly that value, declared once and nowhere else. Every file under `public/images/brand/` and `public/fonts/` is a recorded kit copy or a recorded derivative with a matching hash; an unrecorded or edited file fails (`npm run check:brand-kit`). A kit value or file is copied, never retyped or retouched |
| Design constitution | The token table in `DESIGN.md` is the one generated from `tokens.css`, and every surface defines the whole semantic set (`npm run design:table`) |
| Tokens | No `var(--token)` read without a fallback that is defined nowhere |
| CSS | Every stylesheet under `src/` and every `<style>` block in an Astro file there parses, and the lint configuration is valid. `stylelint-disable` comments are ignored |
| Screenshots | Each within 0.1% differing pixels of its baseline (`maxDiffPixelRatio: 0.001`). `VISUAL_STRICT=1` adds an exact comparison; see the release matrix below |
| Run completeness | Every cell in the matrix was measured and every screenshot compared in this run (`npm run ratchet`). A check that was skipped is not a check that passed |
| Baseline guard | Screenshot and ratchet changes carry the log rows the rules below require (`npm run check:baselines`) |
| Harness | `scripts/audit-harness verify` exits 0 |

### Ratchets (existing debt; a count may fall, never rise)

A check that already fails on today's site joins the gate as a ratchet, not as a warning and
never behind `|| true`. The baseline file records what exists. A measurement above it fails.
A baseline looser than reality also fails, until it is lowered and committed
(`npm run ratchet -- --update`, `npm run lint:tokens -- --update`,
`npm run lint:css -- --update`; none of them will raise a number).

| Ratchet | Baseline file | Today | What is counted |
|---|---|---|---|
| axe | `tests/baselines/axe.json` | 0 nodes (86 before the redesign); the baseline is empty, so any finding fails | Failing nodes per route, width and rule (WCAG 2.0, 2.1 and 2.2 A and AA tags) |
| Tap targets | `tests/baselines/tap-targets.json` | 0 under 24px, 115 under 44px (47 and 207 before) | Per route at 375. A link inside a sentence is exempt from the 24px count, as WCAG 2.5.8 allows, and counts against 44px |
| Focus not obscured | `tests/baselines/focus-obscured.json` | 4 of 163 stops, all the shared estate bar's last link at phone width (8 of 160 before) | Tab stops covered by other content or left off screen, tested at the centre of the element's first line |
| Overflow | `tests/baselines/overflow.json` | 0 | Elements extending past the viewport outside a scroll or clip container, fixed elements included. Empty, so any overflow fails |
| Gold area | `tests/baselines/gold-area.json` | Home 2.4% (390) and 1.0% (1440); other key routes 0.1% to 0.4% (home was 73.9% and 73.6%) | Tenths of a percent of the first screen in the yellow-gold hue family, per key route at 390 and 1440 |
| Raw colours | `tests/baselines/raw-colours.json` | 84 in 4 files, all in the diagram generators (146 in 9 before the token file) | `#hex`, and a colour function (`rgb()`, `hsl()`, `oklch()` and the like) with literal channels, per file. `rgb(var(--token))` is token usage and is not counted. In a token file, only ordinary rules are counted, not the token declarations |
| CSS defects | `tests/baselines/css-lint.json` | 10 | Stylelint recommended-rule findings, per file and rule |

A count may fall without ceremony. A count that rises, or a key or file that is new, is debt
being accepted: it needs a dated row in `tests/baselines/RATCHET-LOG.md` saying who authorised
it and why, and `check:baselines` fails without one.

Gold area has two limits. The ratchet holds each key route at what was last measured, so gold
cannot creep back. The budget of record is the ceiling no logged rise may cross: **5% of a first
screen** on each measured route (the five key routes, the estate page and Big Brain) at 390 and 1440 (`000-docs/096`, confirmed against the
three measured direction builds in `097`, which ran from 0.3% to 2.4%). The gold-area test fails
above 5% whatever the ratchet baseline says. The measurement counts the whole yellow-gold hue
family on the first screen, including the estate bar's current-site accent and the mark.

The detectors are themselves tested. `tests/support/detectors.spec.ts` plants a defect for
each one (an element pushed past the viewport, a fixed control off the edge, a 20px button, a
row of small links, a covered focus stop, a focus stop off screen, a gold screen) and requires
it to be reported. `scripts/selftest-check-baselines.sh` does the same for the baseline guard,
with seventeen cases.

### Release bar for accessibility

Since the redesign the axe baseline is empty, so the per-pull-request gate already fails on any
new axe finding of any impact. Before a release that changes how pages look, also run
`A11Y_RELEASE=1 npm run test:a11y && npm run ratchet -- --only axe`. The first command fails on
any axe violation of impact serious or critical on a route in the matrix and prints the nodes
it excuses. The one exception is a node inside the shared estate bar, whose source is not
changed from this repository; those are attached to the test output and tracked at the estate.
The second command confirms every axe cell ran: a skipped cell is not a clean one.

An axe pass is not conformance. axe can find some failures of 21 of the 55 WCAG 2.2 A and AA
criteria and has no rule for the other 34 (`000-docs/096`). A release report lists all 55, each
as automated-pass, scripted-check, not-verified, not-applicable or fail, and names what a person
still has to do. `tests/a11y/` holds the scripted checks that go beyond axe.

### Lighthouse

Three runs per page, median asserted, Lighthouse's default mobile profile.

| Assertion | Level | Threshold | Measured 2026-12-02 (median of three, four pages) |
|---|---|---|---|
| Accessibility score | error | 100 | 100 on all four (96, 96, 100, 100 before the redesign) |
| Best practices score | error | 96 or more | 100 on all four |
| SEO score | error | 100 | 100 on all four |
| Cumulative layout shift | error | 0.05 or less | 0.0015 on all four, every run |
| Total page weight | error | 450 KB or less | 107 to 322 KB (209 to 418 KB before; the font request to another host is gone) |
| Performance score | warning | 85 or more | 100 on all four |
| Largest contentful paint | warning | 2.5 s or less | 0.9 s |
| Total blocking time | warning | 300 ms or less | 0 to 53 ms |

Performance timings are warnings because a shared CI runner's processor varies from run to run
(before the redesign the financial atlas page scored 78, 89 and 90 in three consecutive runs).
Scores that do not depend on timing are errors. A threshold is never loosened to make a run
pass; it is changed in a reviewed pull request with a re-pin, with the reason written here.

Three budgets were tightened with the redesign, each to the state it now measures. The
layout-shift budget was 0.1 because the financial atlas page shifted by about 0.05 when its
script-revealed buttons arrived late; those buttons now hold their place before the script
runs, the shift measures 0.0015, and the budget is back at the 0.05 it was first set to. The
accessibility score is 100 on all four pages and is asserted at 100. Page weight fell with the
self-hosted font subset and its budget fell with it.

The Lighthouse accessibility score is a second reading of the same axe rules, not an
independent check, and it is not conformance either.

## Changing a screenshot baseline

1. Make the change. Run `npm run test:visual` and read the diff images in
   `tests/reports/playwright-html`. Confirm every difference is intended.
2. Regenerate in the container: `bash scripts/design-qa.sh tests/visual --update-snapshots=all`.
3. Append a row to `tests/visual/BASELINE-LOG.md`: date, pull request, what changed, who
   authorised it, why. Rows are never edited or removed; a correction is a new row.
4. Re-pin: from the repository root, `scripts/audit-harness init`, and commit `.harness-hash`.

Never regenerate a baseline to make a failure go away. A coding agent does not regenerate one
unless the person directing the work asked for that change.

## The release matrix

Used before a release that changes how pages look, and to prove a refactor changes nothing.
It renders 15 routes at 9 widths in 3 engines (405 screenshots) and compares them with the
same render of a base commit. Nothing is committed.

```bash
git status --porcelain                              # must print nothing
rm -rf tests/visual/__screenshots__/release         # never reuse an old base render
git checkout <base> && npm ci && npm run build
VISUAL_MATRIX=release bash scripts/design-qa.sh tests/visual/pages.spec.ts --update-snapshots=all
git checkout <head> && npm ci && npm run build
VISUAL_MATRIX=release VISUAL_STRICT=1 bash scripts/design-qa.sh tests/visual/pages.spec.ts   # refactor: zero pixels
VISUAL_MATRIX=release bash scripts/design-qa.sh tests/visual/pages.spec.ts                    # release: review each diff
```

`VISUAL_STRICT=1` decodes both images and compares them channel by channel. Playwright's own
comparison leaves out pixels it classes as antialiasing, so it alone is not proof that nothing
moved. Every pixel must be identical, with two measured exceptions, each confined to the boxes
of the elements that cause it:

| Where | Allowance per channel, of 255 | Why |
|---|---|---|
| Inside a raster image the browser has resampled (a photograph drawn smaller than its file) | 8 | The downscale is not bit-stable: the same page rendered twice differed by up to 5 levels in the team photographs |
| Inside an element with a backdrop filter | 1 | A blurred, translucent card composited one level apart between runs |

Text, colour, borders, layout and vector art outside those boxes get no allowance. Inside one,
the allowance covers everything drawn there, the element's own text included: a change of one
level confined to a blurred card, or of up to eight confined to a photograph's box, would pass.
So the claim a strict run supports is: nothing moved and no colour changed anywhere outside
those boxes, and inside them the page is the same to within what the browser itself varies by.
A strict pass is not a claim that two renders are bit-identical.

Strict mode never writes a baseline. If a base image is missing it fails before rendering, so a
second run cannot end up comparing the page with itself.

## What automation does not cover

An axe pass is not WCAG conformance. axe decides the rules that can be read from the DOM and
computed style; no success criterion is fully decided by it (`000-docs/096` lists which it
covers in part and which not at all). These still need a person, and a release report lists
each WCAG 2.2 A and AA criterion as automated-pass, manually-verified, not-verified, or
not-applicable with the reason (a site with no video has nothing to caption):

- keyboard order, and that every control can be reached and operated
- focus visibility on every surface (the focus-obscured check tests one point per stop for
  covering; it does not test visibility, and a person confirms whether a stop is entirely hidden)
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

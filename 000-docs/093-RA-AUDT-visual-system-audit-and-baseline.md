# Visual system audit and baseline

Date: 2026-12-02. Owner: Intent Solutions web team. Tracking: issue #110. Scope:
intentsolutions.io as built from `main` at `bc3c608` (release 4.21.1), before any visual change.
Companion records: the tool evaluation (`094`), the testing standard
(`astro-site/tests/TESTING.md`) and the practice (`095`).

> **Status:** a point-in-time record. Every number below was measured on 2026-12-02 by a check
> that is now in the repository; the command is given so it can be measured again. Where the
> record says "not checked", it was not.

## Finding in one minute

The homepage reads as a wall of mustard, and that is the design working as written, not a bug.
One token, `--intent-stripe: #FFC21A`, is the background of the sticky navigation, the hero,
the closing band and the fixed phone action bar. On a 390 by 844 phone, 73.9% of the first
screen is that yellow; at 1440 by 900 it is 73.6%. The About page is 68.1% and 80.3%.

It looks muddy rather than bright because of what sits on and beside it. The text and panels
are warm brown-greys (`#302F2B`, `#4F4D46`, `#F6F4EE`, `#D3CEC2`), and warm grey on amber reads
as olive. Legibility is not the problem: every text pair in the palette passes its contrast
minimum, the lowest at 5.06:1.

No overlay, opacity, inheritance or specificity fault is involved. The computed styles say
exactly what the source says.

## Root cause, with evidence

Computed styles of the homepage at two sizes
(`093-visual-baseline-evidence/computed-styles.json`):

| Element | `background-color` | `position` | Share of first screen, phone | Share of first screen, desktop |
|---|---|---|---|---|
| Estate bar (shared, not this site's) | `rgb(5, 5, 6)` | static | 5.3% | 5.0% |
| `.site-nav` | `rgb(255, 194, 26)` | sticky | 7.8% | 7.3% |
| `.hero` | `rgb(255, 194, 26)` | relative | 86.8% of the viewport height is hero | 83.2% |
| `.mobile-outcome-action` | `rgb(255, 194, 26)` | fixed | 8.4% | not shown |
| `.closing` | `rgb(255, 194, 26)` | static | below the fold | below the fold |
| `body` | `rgb(255, 255, 255)` | static | | |

Opacity is 1 on the navigation, the hero and every element inside the hero. The yellow comes
from four rules that each read the same token: `SiteNav.astro` (`.site-nav`), and
`index.astro` (`.hero`, `.closing`, `.mobile-outcome-action`). `about.astro` repeats the hero
treatment.

The warm neutrals are in `src/styles/global.css`: `--intent-text-2: #302F2B`,
`--intent-muted: #4F4D46`, `--intent-surface: #F6F4EE`, `--intent-line: #D3CEC2`. The hero lede
computes to `rgb(48, 47, 43)` on `rgb(255, 194, 26)`.

The gold-area check (`npm run test:visual`, `tests/visual/gold-area.spec.ts`) counts pixels in
the yellow-gold hue family in the first screen of the five key routes:

| Route | Phone 390 by 844 | Desktop 1440 by 900 |
|---|---|---|
| Home | 73.9% | 73.6% |
| About | 68.1% | 80.3% |
| Contact | 7.5% | 6.5% |
| Financial atlas | 7.8% | 6.5% |
| A field note | 7.4% | 6.6% |

The inner pages sit near 7% because they carry yellow only in the navigation bar, over a white
hero. So the site also has two looks: yellow-led on Home and About, white-led everywhere else.

## Palette of record against palette in the repository

The Night & Gold palette (night `#102733`, gold `#E1A51D`, blue `#0A5F89`, paper `#F2F7F9`) was
decided on 2026-12-01. It is on no branch of this repository. The brand family contract (`084`)
still records the 2026-11-28 road-stripe amendment as current, and the brand kit's README cites
a Night & Gold amendment to `084` that has not been written. `CLAUDE.md` describes a third,
older identity (charcoal, Syne, orange). Three documents, three palettes; the code matches the
middle one.

## Colour discipline

`npm run lint:tokens -- --report`. Raw colour literals (a `#hex`, or a colour function such as
`rgb()`, `hsl()` or `oklch()` with literal channels; `rgb(var(--token))` is token usage and is
not counted):

| File | Literals |
|---|---|
| `src/diagrams/operating-atlas.css` | 54 |
| `src/pages/estate.astro` | 35 |
| `src/styles/economics.css` | 20 |
| `scripts/build-financial-diagrams.mjs` | 15 |
| `src/diagrams/atlas-render.mjs` | 8 |
| `src/diagrams/economics-charts.mjs` | 7 |
| `src/components/Footer.tsx` | 4 |
| `src/styles/bbb.css` | 2 |
| `src/pages/about.astro` | 1 |
| **Total, 9 files of 80 scanned** | **146** |

Every `var(--token)` read without a fallback is defined somewhere; there are no dangling
tokens.

Token names mislead. `--color-orange` is sign black (`21 21 19`). `--intent-ink` is the white
page ground and `--intent-text` is the ink. The file says so in a comment, which is the only
thing that stops a reader from getting it backwards.

Two primary buttons disagree: `.btn-primary` in `global.css` (0.875rem by 1.75rem padding,
lifts on hover) and the homepage's scoped `.button.primary` (0.72rem by 1.15rem, 3rem minimum
height, no lift). The 404 page uses the first, the homepage the second.

## Contrast

`npm run check:contrast`: 18 approved text-on-surface pairs, all at or above their minimum.

| Lowest five | Ratio | Minimum |
|---|---|---|
| captions on a panel (`--intent-faint` on `--intent-surface`) | 5.06 | 4.5 |
| supporting text on the signage ground (`--intent-muted` on `--intent-stripe`) | 5.23 | 4.5 |
| captions on the page ground (`--intent-faint` on `--intent-ink`) | 5.56 | 4.5 |
| supporting text on an inset panel | 6.41 | 4.5 |
| supporting text on a raised panel | 7.16 | 4.5 |

The matrix checks the palette. Rendered text is checked by axe, below, and it finds pairs the
palette does not approve.

## Accessibility, automated part only

`npm run test:a11y`: axe with the WCAG 2.0, 2.1 and 2.2 A and AA tags, 15 routes at 375 and
1440. 86 failing nodes across 30 route-and-width cells. This is what a tool can decide. It is
not a statement about conformance; keyboard order, focus visibility, screen-reader output and
zoom were not checked in this audit.

| Rule | Nodes | Where | What it is |
|---|---|---|---|
| `link-in-text-block` | 35 | About, How it works, Alliance | Links inside sentences are told apart from the text by colour alone |
| `color-contrast` | 30 | A field note (code highlighting), Big Brain (numbered list), Home (the yellow "IS" monogram on white) | Rendered text below 4.5:1 |
| `label-content-name-mismatch` | 14 | 14 of the 15 routes at phone width | The menu toggle shows "Menu" and is named "Open navigation" |
| `target-size` | 4 | The estate page | Targets under 24 by 24 |
| `scrollable-region-focusable` | 3 | A financial atlas chapter | Scrolling tables a keyboard cannot reach |

The monogram finding is the brand rule in miniature: yellow on white. The palette of record
bans it; the page still does it.

## Layout and touch

`npm run test:responsive`.

- **Overflow: none.** The layout sets `overflow-x: clip` on the page, so the usual test
  (`scrollWidth > clientWidth`) cannot fail. The check here measures every visible element's
  box instead. At 320, 375, 768 and 1440 on all 15 routes, no element extends past the viewport
  outside its own scroll or clip container. The check is proven to fire: a self-test pushes
  an element past the edge and requires it to be reported.
- **Tap targets at 375:** 47 are smaller than 24 by 24 (the WCAG 2.2 AA minimum, with links
  inside a sentence exempt) and 207 are smaller than 44 by 44 (sentence links included). The
  ones under 24 are on About (21), the estate page (11), Big Brain (5), the two financial atlas
  pages (3 each), and one each on the field-notes index, a field note, the projects page and a
  legacy page.
- **Focus not obscured:** tabbing through four routes on a 375 by 667 screen, 8 of 160 stops
  are covered or left off screen at the point tested (the centre of the focused element's
  first line).
  - Three are on Home, where the fixed phone action bar sits over the focused link.
  - One is on every route tested: in the shared estate bar, the "Demos" link takes focus with
    its centre at the right edge of the screen, half cut off by the bar's sideways scroll. It
    belongs to the estate bar, not this site, and is recorded with the estate bar findings.
  - One is the tall message field on Contact, whose centre falls below the screen while its top
    is visible.
  Nobody has yet confirmed by eye whether any of these stops is entirely hidden.
- **`viewport-fit=cover` is absent.** The page uses `env(safe-area-inset-*)`, which resolves to
  zero on iOS without it. Not measurable in emulation; recorded from the source.

## CSS validity

`npm run lint:css`: Stylelint's recommended rules over 60 files (55 Astro files, 5
stylesheets). 10 findings: 4 duplicate selectors, 3 duplicate properties, 2 uses of the
deprecated `clip` property, 1 shorthand that overrides a longhand (`bbb.css`, `line-height`
lost to `font`). They are held as a ratchet rather than fixed here, because fixing a duplicate
or an override can move a pixel and this change is meant to move none.

## Performance

`npm run perf`: Lighthouse 13.6.0, mobile profile, three runs per page, in the pinned
container. Medians:

| Page | Performance | Accessibility | Best practices | SEO | Largest paint | Layout shift | Weight |
|---|---|---|---|---|---|---|---|
| Home | 100 | 96 | 100 | 100 | 1.5 s | 0 | 209 KB |
| About | 100 | 96 | 100 | 100 | 1.5 s | 0.005 | 418 KB |
| Contact | 100 | 100 | 100 | 100 | 1.5 s | 0.003 | 286 KB |
| Financial atlas | 89 | 100 | 100 | 100 | 1.5 s | 0.004 or 0.052 | 274 KB |

The site is fast and the redesign must keep it so. One defect: the financial atlas page shifts
its layout by about 0.05 when something on it arrives late (seen in two of three runs on a
hosted CI runner) and by 0.004 when it does not. Both are inside the "good" range, and the
cause is not yet identified; the web font swapping in and the page's scripted figures are the
candidates. The financial atlas page's score moved
between 78 and 90 across three runs on a busy machine, driven by blocking time, so timing
scores are warnings in the gate and the others are errors. The two accessibility scores of 96
are the same axe findings counted above (the menu toggle's name on both pages, the monogram on
Home, colour-only links on About).

## Test infrastructure as found

- A Playwright config with seven device projects and one spec file, run by no workflow. Its
  header described a 76-question survey this site no longer has.
- A second, older `playwright.config.js` pointing at production.
- Five npm scripts naming browser projects that exist only in that older config, which the
  runner does not load when both are present.
- Three test documents and a helper about the same retired survey.
- No accessibility, performance, CSS or screenshot gate. No Firefox build installed.
- The audit harness vendored since September and never initialised, so nothing was pinned.
- `npm audit`: 27 advisories in the lockfile (2 critical, 16 high). Not caused by this work.
  The change that carries this record brings it to 21 by upgrading Playwright and removing two
  unused packages; the rest are tracked separately.

All of the above except the last line is addressed in the change that carries this record.

## The baseline

65 screenshots of the site as it is, rendered in the pinned Playwright container: 45 full
pages (15 routes at 375, 768 and 1440 in Chromium) and 20 first screens (5 key routes at 390
and 1440 in Firefox and WebKit). They are in `astro-site/tests/visual/__screenshots__/ci/`, logged in
`tests/visual/BASELINE-LOG.md` and hash-pinned.

Their purpose is to be the "before". The token refactor that follows must reproduce them
exactly; the redesign after it must change them on purpose, with a log entry.

## Not checked

- Real devices. Everything here is desktop engines and one emulated iPhone profile.
- Keyboard walk, focus visibility, screen readers, zoom to 200% and 400%.
- The generated atlas and financial diagram pages (`/estate-blueprint*.html`,
  `/financial-diagrams/*`). They are outside the route matrix and have their own bead.
- States other than the default: hover, focus, the open phone menu, form errors. Journeys
  exercise some of them; none is in a screenshot baseline.
- Production. The build under test is local, from the same commit production serves.

# DESIGN.md

The design constitution for coding agents working on the intentsolutions.io site
(`astro-site/`). It says where colour comes from and the few rules an implementer must hold.
It is short on purpose.

## Authorities

- **Brand rules of record:** [`000-docs/084-AT-DSGN-brand-family-contract.md`](000-docs/084-AT-DSGN-brand-family-contract.md)
  and its amendments. This file does not restate them. If this file and `084` disagree, `084`
  wins and this file is fixed.
- **Night & Gold research and the computed contrast tables:**
  [`000-docs/096-RA-ANLY-night-and-gold-design-research.md`](000-docs/096-RA-ANLY-night-and-gold-design-research.md).
- **Brand kit colours:** `astro-site/src/styles/brand/colors.json`, a hash-checked copy of the
  kit master. Never retype a kit value from anywhere else.
- **Gates and thresholds:** [`astro-site/tests/TESTING.md`](astro-site/tests/TESTING.md).
- **How design work is run:** [`000-docs/095-OD-STND-design-engineering-practice.md`](000-docs/095-OD-STND-design-engineering-practice.md).

## Status

The site is Night & Gold (kit decided 2026-12-01), in the night-led direction `096` calls C:
night navigation, title blocks, bands, closing block and footer; paper reading sections. The
surfaces are in force on every page. There is no build-time or run-time switch between
directions; `astro-site/src/styles/tokens.css` is the only source of the design's colour.

Two things are still open, and this file is corrected when they close:

- **`084` adopts the kit palette, not the derived values.** Its Night & Gold amendment
  (2026-12-01, written 2026-12-02) records the palette, roles, gold rule, surface rule, primary
  action, links and focus. It adopts no `--derived-*` value, so each one is still a proposal
  from `096`, not a brand colour.
- **Two derived values are not in `096`.** `--derived-raised-night` (`#17323F`) and
  `--derived-secondary-night` (`#CCD8DE`) were requested by the director. Their ratios were
  computed for the token file with the same formula `096` uses and are quoted in its comments.

## The three tiers

All colour lives in `astro-site/src/styles/tokens.css`.

1. **Tier 1, primitives** (the first `:root` block). The only place a literal colour may
   appear. Three groups:
   - `--kit-*`: one per entry in `colors.json`, same hex.
   - `--derived-*`: values the kit does not define. Most are proposed in `096` (link on night,
     bronze, button hover and pressed steps, disabled, control boundary, divider, status). Raised
     night and secondary text on night came from the director (see Status).
   - Figure and print primitives (`--diagram-*`, `--print-*`): the strokes and fills of the
     estate chapter previews and the ink of printed economics pages. They belong to neither
     surface and no Tier 2 token points at them. Since 2026-12-02 the four diagram primitives
     alias paper-side palette values (kit muted, bronze rule, bronze, white), because the
     chapter preview cards sit on paper. No road-stripe primitive remains.
2. **Tier 2, semantic tokens** (the `:root, [data-surface="paper"]` block). Named for the job:
   `--surface-page`, `--text-primary`, `--action-primary-bg`, `--focus-ring`, `--link` and the
   rest. Each points at one primitive with `var()`. Never a literal. The default and the paper
   surface are one declaration, so anything outside a declared surface resolves as paper.
3. **Tier 3, surface modes.** `[data-surface="night"]` redefines the full Tier 2 set; paper is
   the Tier 2 block itself. No token is declared anywhere else. All of it is built from
   `--kit-*` and `--derived-*` only.

**The rule:** literals live in Tier 1 only, and components and pages read Tier 2 tokens.
`npm run lint:tokens` gates two things: it counts raw colour literals per file as a ratchet
that may only fall (`npm run lint:tokens -- --report` lists the files that still hold any),
and it fails on a `var()` read of a token that is defined nowhere. Reading Tier 2 rather than a
primitive is a rule for reviewers, not a gate. The known primitive reads are the estate bar
accent (`--kit-gold`, because the bar's ground is the estate's own black, see `088`), the
`--diagram-*` strokes and fills in `estate.astro`, and the print rules in `economics.css`.

The legacy names (`--intent-*`, `--color-*`) are gone from `global.css`; nothing declares or
reads them.

## Surfaces

- **Two grounds only: night and paper.** White is the paper surface's raised step and is for
  cards, never the ground of a section. There is no light/dark toggle, no
  `prefers-color-scheme` switch and no third ground (one dated exception: the generated
  diagram panels, below).
- Every region of a page carries `data-surface="night|paper"` and a `data-region` name: `page`,
  `nav`, `hero`, `page-header`, `section`, `section-alt`, `band`, `closing`, `footer`,
  `action-bar` or `card`. The surface sets its own `background`, `color` and `color-scheme`,
  and every Tier 2 token inside it resolves for that surface.
- Night: `nav`, `hero`, `page-header`, `band`, `closing`, `footer`, `action-bar` and `card`.
  Paper: `page`, `section` and `section-alt`.
- `section` and `section-alt` have the same ground. Adjacent reading sections are parted by a
  full-width 1px `--border` rule (`global.css`), never by a change of ground. The footer follows
  the night closing block on the same ground and is parted from it by a 1px `--divider` rule.
  Which surface a region gets is decided in one place, `astro-site/src/data/surfaces.ts`.
- Each surface has two steps at most: `--surface-page` and `--surface-raised`. The inset reuses
  the ground and is told apart by its border.
- **A region never redeclares a token.** Tokens are declared on `:root` and the two surfaces
  only; a custom property declared anywhere else fails `npm run design:table`, and fails
  `npm run check:contrast` if a pair reaches it. Where a region needs a different look, its
  component CSS chooses among the Tier 2 tokens. A card is a night chip, and:
  - in the hero, where a night card would sit flush, it paints `var(--surface-raised)` and
    hovers to `var(--surface-page)`;
  - in a paper reading section it sets its edge to `var(--surface-page)`, so the chip is edged
    by its own fill;
  - a team portrait on a night card sits on `var(--surface-raised)`, the raised night step.
- **Team portraits** are files rendered on the raised night ground, in
  `astro-site/public/images/team/raised-night/`. One treatment, wherever they appear.
- **Field-note code blocks are night cards.** `astro.config.mjs` marks each block
  `data-surface="night" data-region="card"`, and `global.css` sets the `--astro-code-*`
  variables from Tier 2 tokens, so code colours come from the same tokens as everything else.
- A custom property that refers to another is resolved where it is declared. An alias declared
  on `:root` would keep its paper value inside a night surface. Only code that reads Tier 2
  tokens directly follows the surface.

## Rules an implementer needs

A surface block sets the ground, the text colour and the colour scheme, but adds no underline
or focus style by itself; components must read `--link` and `--focus-ring`. The reasons and the
measured ratios are in `096`; the brand rules are in the `084` Night & Gold amendment.

- **Gold sits on night only, and only through three tokens:** `--action-primary-bg` (the one
  primary action, with a night label), `--accent` (accent text) and `--accent-decor` (the lane
  line, the monogram, underline colour, bullet dots). The mark image and the estate bar accent
  are the other two places gold appears. `096` gives the order in which gold is spent and the
  full never-list.
- **Gold budget:** the working target is 5% or less of a first screen (`096`; the gate is the
  gold-area check in `TESTING.md`). Measured on the homepage on 2026-12-02: 1.0% at 1440 and
  2.4% at 390.
- **No gold on paper or white.** On the paper surface the same three tokens resolve to night
  (the action) and bronze (`--accent` 6.00 on paper; `--accent-decor` 3.76, marks and rules of
  2px or more). A component never reads `--kit-gold` to get around this.
- **`--accent-decor` is decorative on both surfaces.** It needs 3:1 and is never a text colour.
  Text that takes the accent reads `--accent`.
- **Text on night has three steps:** `--text-primary` (paper), `--text-secondary` (one step
  down, for ledes and explanatory copy) and `--text-muted` (labels and captions). On paper
  secondary and muted are the same kit muted.
- **The primary action is gold on night and night on paper.** A filled night button on a paper
  section is that section's primary action, not a second button style. One primary per view.
- **One filled button in view at a time,** with the same verb at the close of the page. The
  phone action bar repeats the primary action, so it shows only while no other primary button
  is on screen.
- **Links are underlined on both surfaces.** Colour alone cannot identify a link in this
  palette.
- **Focus ring:** paper on night, night on paper. Never gold.
- **Status** colours always come with an icon and a word.

### Known exception: generated diagram panels (2026-12-02)

The generated operating-atlas and financial diagram panels (`astro-site/src/diagrams/**`,
`astro-site/scripts/build-financial-diagrams.mjs`, and the panels they render on the estate
and economics pages) keep their pre-redesign colours, including a neutral black panel and
yellow strokes, until their own token pass at those sources (`084` lists them as out of
scope). They are the only place a third ground or yellow appears on the site. This is a known,
tracked exception, not a precedent: no other component copies those colours.

## Adding a token

1. Add the Tier 1 primitive. A kit value is copied from `colors.json`. Any other value is a
   `--derived-*` proposal with its contrast ratio in the trailing comment, and is recorded in
   `084` when adopted. Never invent, adjust or round a brand value. `npm run check:brand-kit`
   (from `astro-site/`) checks that every kit value matches `colors.json`.
2. Add the Tier 2 role in the `:root, [data-surface="paper"]` block with a short trailing role
   comment and its paper value, then set its night value in the night block. Nowhere else.
3. Add every text-on-surface pair the token makes possible to
   `astro-site/tests/contrast/pairs.json` and run `npm run check:contrast` from `astro-site/`,
   which prints every pair and its ratio. The matrix resolves a token the way the cascade does:
   a token declared on a surface resolves there, and one the surface only inherits arrives with
   the default's values (see Surfaces).
4. Regenerate the token table below with `npm run design:table -- --write` from
   `astro-site/`, then re-pin from the repository root: `scripts/audit-harness init`.

Every declaration in Tier 1 and Tier 2 ends with a same-line comment; that comment is the Role
column below.

## Token table

Generated from `astro-site/src/styles/tokens.css`. Do not edit by hand. Values are shown
resolved to a literal. Default is what the token resolves to with no surface declared, which is
the paper value; On night and On paper are what it resolves to on that surface, empty for a
primitive; Role is the declaration's trailing comment. Regenerate with
`npm run design:table -- --write` from `astro-site/`.

<!-- tokens:start -->
| Token | Tier | Default | On night | On paper | Role |
|---|---|---|---|---|---|
| `--kit-night` | 1 | `#102733` |  |  | kit "Night": header, hero, closing, footer; ink on light grounds |
| `--kit-gold` | 1 | `#E1A51D` |  |  | kit "Gold": logo on dark, primary buttons, highlights; never text on light grounds |
| `--kit-blue` | 1 | `#0A5F89` |  |  | kit "Blue": links and secondary emphasis on light grounds |
| `--kit-paper` | 1 | `#F2F7F9` |  |  | kit "Paper": page ground |
| `--kit-white` | 1 | `#FFFFFF` |  |  | kit "White": cards |
| `--kit-muted` | 1 | `#36515E` |  |  | kit "Muted": supporting copy on light grounds |
| `--kit-muted-on-night` | 1 | `#9EB3BD` |  |  | kit "Muted on night": supporting copy on night |
| `--derived-link-night` | 1 | `#7CC4E8` |  |  | link on night; 8.02 on night |
| `--derived-link-night-hover` | 1 | `#A9DBF3` |  |  | link hover on night; 10.37 on night |
| `--derived-bronze` | 1 | `#7F5606` |  |  | accent text on paper, where gold is banned; 6.00 on paper, 6.48 on white |
| `--derived-bronze-rule` | 1 | `#A87410` |  |  | accent rule on paper, 2px or thicker, never text; 3.76 on paper |
| `--derived-gold-hover` | 1 | `#EDB93F` |  |  | gold button hover on night; night label 8.53 |
| `--derived-gold-active` | 1 | `#C48E12` |  |  | gold button pressed on night; night label 5.31 |
| `--derived-night-hover` | 1 | `#1E4050` |  |  | night button hover on paper; paper label 10.21 |
| `--derived-night-active` | 1 | `#0A1A22` |  |  | night button pressed on paper; paper label 16.42 |
| `--derived-raised-night` | 1 | `#17323F` |  |  | raised step on night; given by the director, not in the kit, not in 096; computed on it: paper 12.43, secondary-night 9.23, muted-on-night 6.15, link-night 6.97, gold 6.13; 1.15 against night, a step, by design |
| `--derived-secondary-night` | 1 | `#CCD8DE` |  |  | secondary text on night; requested by the director, not in the kit, not in 096; the sRGB mix of kit muted-on-night and kit paper, 55% of the way to paper; computed: 10.62 on night #102733, 9.23 on raised night #17323F |
| `--derived-control-boundary-night` | 1 | `#6B8794` |  |  | control boundary on night; 4.05 against night |
| `--derived-control-boundary-paper` | 1 | `#65808D` |  |  | control boundary on paper; 3.86 against paper |
| `--derived-divider-night` | 1 | `#23404E` |  |  | decorative divider on night; 1.40 against night, by design |
| `--derived-divider-paper` | 1 | `#D3DEE3` |  |  | decorative divider on paper; 1.26 against paper, by design |
| `--derived-disabled-fill-night` | 1 | `#23404E` |  |  | disabled fill on night (#23404E in 096) |
| `--derived-disabled-label-night` | 1 | `#9EB3BD` |  |  | disabled label on night; 5.03 on the disabled fill |
| `--derived-disabled-fill-paper` | 1 | `#D3DEE3` |  |  | disabled fill on paper (#D3DEE3 in 096) |
| `--derived-disabled-label-paper` | 1 | `#36515E` |  |  | disabled label on paper; 6.14 on the disabled fill |
| `--derived-success-night` | 1 | `#6FD09A` |  |  | success on night; 8.20 |
| `--derived-success-paper` | 1 | `#17663A` |  |  | success on paper; 6.48 |
| `--derived-warning-night` | 1 | `#FFD166` |  |  | warning on night; 10.70; needs an icon and a word |
| `--derived-warning-paper` | 1 | `#8A4B00` |  |  | warning on paper; 6.29; needs an icon and a word |
| `--derived-error-night` | 1 | `#FF9B91` |  |  | error on night; 7.60 |
| `--derived-error-paper` | 1 | `#B3261E` |  |  | error on paper; 6.05 |
| `--derived-clear` | 1 | `transparent` |  |  | no fill, for outlined buttons; a keyword, not a 096 proposal |
| `--diagram-region-line` | 1 | `#36515E` |  |  | region outline stroke in the chapter previews; kit muted on paper and white |
| `--diagram-feedback` | 1 | `#A87410` |  |  | feedback edge stroke, dashed and 7 units wide, in the chapter previews; bronze rule, 3.76 on paper |
| `--diagram-proposed-line` | 1 | `#7F5606` |  |  | outline stroke of a proposed node in the chapter previews; bronze, 6.00 on paper |
| `--diagram-proposed-fill` | 1 | `#FFFFFF` |  |  | fill of a proposed node in the chapter previews; told apart from a standing node by its bronze outline |
| `--print-ink` | 1 | `#111111` |  |  | print only: main text of economics pages and figures (economics.css) |
| `--print-ink-2` | 1 | `#222222` |  |  | print only: paragraphs, links, captions and fact labels on economics pages (economics.css) |
| `--surface-page` | 2 | `#F2F7F9` | `#102733` | `#F2F7F9` | the ground of a page or section |
| `--surface-raised` | 2 | `#FFFFFF` | `#17323F` | `#FFFFFF` | a card or panel one step off the ground |
| `--surface-inset` | 2 | `#F2F7F9` | `#102733` | `#F2F7F9` | a well or inset panel; same value as the ground, told apart by its border |
| `--text-primary` | 2 | `#102733` | `#F2F7F9` | `#102733` | body text and headings; on paper 14.29, on white 15.44 |
| `--text-secondary` | 2 | `#36515E` | `#CCD8DE` | `#36515E` | secondary text and ledes; on paper 7.79, on white 8.41; on night it is one step brighter than --text-muted |
| `--text-muted` | 2 | `#36515E` | `#9EB3BD` | `#36515E` | supporting text, labels and captions; on paper 7.79, on white 8.41 |
| `--accent` | 2 | `#7F5606` | `#E1A51D` | `#7F5606` | accent text such as step numbers and numeral markers; must meet 4.5; bronze on paper 6.00, gold on night 7.05 |
| `--accent-decor` | 2 | `#A87410` | `#E1A51D` | `#A87410` | decorative marks only (dashes, bullet dots, underline colour, the monogram); never text; 3:1 is enough; on paper 3.76 (096), on white 4.06 (computed); rules 2px or thicker |
| `--action-primary-bg` | 2 | `#102733` | `#E1A51D` | `#102733` | fill of the one primary button |
| `--action-primary-fg` | 2 | `#F2F7F9` | `#102733` | `#F2F7F9` | label of the primary button; paper on night 14.29, night on gold 7.05 |
| `--action-primary-bg-hover` | 2 | `#1E4050` | `#EDB93F` | `#1E4050` | primary button fill on hover |
| `--action-primary-bg-active` | 2 | `#0A1A22` | `#C48E12` | `#0A1A22` | primary button fill when pressed |
| `--action-primary-bg-disabled` | 2 | `#D3DEE3` | `#23404E` | `#D3DEE3` | disabled primary fill |
| `--action-primary-fg-disabled` | 2 | `#36515E` | `#9EB3BD` | `#36515E` | disabled primary label, which carries a message while a form sends |
| `--action-secondary-bg` | 2 | `transparent` | `transparent` | `transparent` | fill of an outlined button |
| `--action-secondary-fg` | 2 | `#102733` | `#F2F7F9` | `#102733` | label of an outlined button |
| `--action-secondary-border` | 2 | `#65808D` | `#6B8794` | `#65808D` | outline of an outlined button |
| `--action-secondary-bg-hover` | 2 | `#FFFFFF` | `#17323F` | `#FFFFFF` | outlined button fill on hover |
| `--action-secondary-fg-hover` | 2 | `#102733` | `#F2F7F9` | `#102733` | outlined button label on hover |
| `--border` | 2 | `#65808D` | `#6B8794` | `#65808D` | default border and control edge |
| `--border-strong` | 2 | `#102733` | `#9EB3BD` | `#102733` | hard 2px rule on cards and section breaks |
| `--divider` | 2 | `#D3DEE3` | `#23404E` | `#D3DEE3` | soft line between items; decorative |
| `--focus-ring` | 2 | `#102733` | `#F2F7F9` | `#102733` | keyboard focus outline; never gold |
| `--status-success` | 2 | `#17663A` | `#6FD09A` | `#17663A` | success message; always with an icon and a word |
| `--status-warning` | 2 | `#8A4B00` | `#FFD166` | `#8A4B00` | warning message; always with an icon and a word |
| `--status-error` | 2 | `#B3261E` | `#FF9B91` | `#B3261E` | error message and required mark; always with an icon and a word |
| `--nav-bg` | 2 | `#102733` | `#102733` | `#102733` | navigation bar ground; the navigation is a night band on every page |
| `--nav-fg` | 2 | `#F2F7F9` | `#F2F7F9` | `#F2F7F9` | navigation bar text |
| `--link` | 2 | `#0A5F89` | `#7CC4E8` | `#0A5F89` | inline link text, always underlined; on paper 6.45, on white 6.97 |
| `--link-hover` | 2 | `#102733` | `#A9DBF3` | `#102733` | inline link text on hover or focus; 096 gives no paper hover, so night ink, 14.29 |
<!-- tokens:end -->

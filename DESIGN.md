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

Issue #110 moves the site from the road-stripe identity (2026-11-28) to Night & Gold
(2026-12-01) in three pull requests. This file arrives with the second: colour is now
centralised in `astro-site/src/styles/tokens.css` with no visual change. Today's Tier 2
defaults reproduce the road-stripe colours exactly. The Night & Gold amendment to `084` has
not been written yet; until it is, the `--derived-*` values are proposals, from `096` with one
exception: `--derived-raised-night` (`#17323F`) was supplied by the director and is not in
`096`; its ratios were computed separately and are now checked by the contrast matrix. The
default (no surface) values of the disabled-action, success and warning roles hold the paper
proposals, because the road-stripe identity has no value for them and no component reads them
yet.

## The three tiers

All colour lives in `astro-site/src/styles/tokens.css`.

1. **Tier 1, primitives.** The only place a literal colour may appear. Three groups:
   - `--kit-*`: one per entry in `colors.json`, same hex.
   - `--derived-*`: values the kit does not define, proposed in `096` (link on night, bronze,
     button hover and pressed steps, disabled, control boundary, divider, status), plus raised
     night, which the director supplied (see Status).
   - Road-stripe primitives (`--stripe-*`, `--sign-*`, `--concrete*`, `--ink-*`, `--ch-*` and
     the alpha variants): today's identity. They are removed after the redesign.
2. **Tier 2, semantic tokens.** Named for the job: `--surface-page`, `--text-primary`,
   `--action-primary-bg`, `--focus-ring`, `--link` and the rest. Each points at one primitive
   with `var()`. Never a literal. `--accent` is for accent text and must meet 4.5:1;
   `--accent-decor` is for non-text marks (dashes, bullet dots, underline colour, the monogram)
   and needs 3:1.
3. **Tier 3, surface modes.** `[data-surface="night"]` and `[data-surface="paper"]` each
   redefine the full Tier 2 set from `--kit-*` and `--derived-*` only.

**The rule:** literals live in Tier 1 only, and components and pages read Tier 2 tokens.
`npm run lint:tokens` gates two things: it counts raw colour literals per file as a ratchet
that may only fall (86 remain today, all in the diagram generators under `src/diagrams/`,
`scripts/build-financial-diagrams.mjs` and `src/styles/bbb.css`), and it fails on a `var()`
read of a token that is defined nowhere. Reading Tier 2 rather than a primitive is a rule for
reviewers, not a gate. Some of today's code reads primitives directly where no role has the
same value, for example `--pure-black` in `about.astro` and the `--diagram-*` primitives in
`estate.astro`.

The legacy names in `global.css` (`--intent-*`, `--color-*`) still exist. The alias map at the
end of `tokens.css` says what each becomes. They are kept until no component reads them.

## Surfaces

- A section declares `data-surface="night"` or `data-surface="paper"`. The block then sets
  its own `background`, `color` and `color-scheme`, and every Tier 2 token inside it resolves
  for that surface.
- There is no light/dark toggle, no `prefers-color-scheme` switch and no third ground.
- **In this pull request no element declares a surface.** The surface blocks change nothing
  until the redesign applies them.
- A custom property that refers to another is resolved where it is declared. A legacy alias
  declared on `:root` keeps its root value inside a surface. Only code that reads Tier 2 tokens
  directly follows the surface, so migrate a component to Tier 2 before putting it on a surface.

## Rules an implementer needs

These are the rules for a section once it is put on a surface, which is the redesign's work.
Today's pages do not all meet them yet: the phone action bar still repeats a button, footer
links are not underlined, and form errors carry no icon. A surface block sets the ground, the
text colour and the colour scheme, but adds no underline or focus style by itself; components
must read `--link` and `--focus-ring`.

- **Gold sits on night only.** On night the one primary action is gold with a night label. On
  paper the primary action is night with a paper label. Never gold text, a thin gold line or
  a gold outline on paper or white; on paper the accent is bronze.
- **One filled button in view at a time,** with the same verb at the close of the page. The
  phone action bar must not repeat a button already on screen.
- **Links are underlined on both surfaces.** Colour alone cannot identify a link in this
  palette.
- **Focus ring:** paper on night, night on paper. Never gold.
- **Status** colours always come with an icon and a word.

## Adding a token

1. Add the Tier 1 primitive. A kit value is copied from `colors.json`. Any other value is a
   `--derived-*` proposal with its contrast ratio in the trailing comment, and is recorded in
   `084` when adopted. Never invent, adjust or round a brand value. `npm run check:brand-kit`
   (from `astro-site/`) checks that every kit value matches `colors.json`.
2. Add the Tier 2 role on `:root` (below the `TIER 2` marker) with a short trailing role
   comment, then set it in both surface blocks.
3. Add every text-on-surface pair the token makes possible to
   `astro-site/tests/contrast/pairs.json` and run `npm run check:contrast` from `astro-site/`.
   The matrix covers 97 pairs in three scopes: the default a page gets today (including the
   legacy `--intent-*` aliases today's pages actually read), `night` and `paper`. It resolves
   a token the way the cascade does: a token declared on a surface resolves there, and one the
   surface only inherits arrives with the default's values (see Surfaces).
4. Regenerate the token table below with `npm run design:table -- --write` from
   `astro-site/`, then re-pin from the repository root: `scripts/audit-harness init`.

Every declaration in Tier 1 and Tier 2 ends with a same-line comment; that comment is the Role
column below.

## Token table

Generated from `astro-site/src/styles/tokens.css`. Do not edit by hand. Values are shown
resolved to a literal. Default is what the token resolves to with no surface declared; On night
and On paper are what it resolves to on that surface, empty for a primitive; Role is the
declaration's trailing comment. Regenerate with `npm run design:table -- --write` from
`astro-site/`.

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
| `--derived-raised-night` | 1 | `#17323F` |  |  | raised step on night; given by the director, not in 096; paper 12.43, muted-on-night 6.15, link-night 6.97, gold 6.13 on it (scratch computation, same formula) |
| `--derived-control-boundary-night` | 1 | `#6B8794` |  |  | control boundary on night; 4.05 against night |
| `--derived-control-boundary-paper` | 1 | `#65808D` |  |  | control boundary on paper; 3.86 against paper |
| `--derived-divider-night` | 1 | `#23404E` |  |  | decorative divider on night; 1.40 against night, by design |
| `--derived-divider-paper` | 1 | `#D3DEE3` |  |  | decorative divider on paper; 1.26 against paper, by design |
| `--derived-disabled-fill-night` | 1 | `#23404E` |  |  | disabled fill on night (#23404E in 096) |
| `--derived-disabled-label-night` | 1 | `#9EB3BD` |  |  | disabled label on night; 5.03 on the disabled fill |
| `--derived-disabled-border-night` | 1 | `#6B8794` |  |  | disabled border on night; 4.05 against night |
| `--derived-disabled-fill-paper` | 1 | `#D3DEE3` |  |  | disabled fill on paper (#D3DEE3 in 096) |
| `--derived-disabled-label-paper` | 1 | `#36515E` |  |  | disabled label on paper; 6.14 on the disabled fill |
| `--derived-disabled-border-paper` | 1 | `#65808D` |  |  | disabled border on paper; 3.86 against paper |
| `--derived-success-night` | 1 | `#6FD09A` |  |  | success on night; 8.20 |
| `--derived-success-paper` | 1 | `#17663A` |  |  | success on paper; 6.48 |
| `--derived-warning-night` | 1 | `#FFD166` |  |  | warning on night; 10.70; needs an icon and a word |
| `--derived-warning-paper` | 1 | `#8A4B00` |  |  | warning on paper; 6.29; needs an icon and a word |
| `--derived-error-night` | 1 | `#FF9B91` |  |  | error on night; 7.60 |
| `--derived-error-paper` | 1 | `#B3261E` |  |  | error on paper; 6.05 |
| `--derived-clear` | 1 | `transparent` |  |  | no fill, for outlined buttons; a keyword, not a 096 proposal; shared by both identities |
| `--stripe-yellow` | 1 | `#FFC21A` |  |  | road-stripe yellow: header, hero, closing block, highlights |
| `--stripe-yellow-hi` | 1 | `#FFD24D` |  |  | lighter stripe yellow |
| `--sign-black` | 1 | `#151513` |  |  | sign black: type, rules, action ground |
| `--pure-black` | 1 | `#000000` |  |  | action hover and today's focus ring |
| `--stripe-white` | 1 | `#FFFFFF` |  |  | white page ground |
| `--concrete` | 1 | `#F6F4EE` |  |  | concrete panel |
| `--concrete-2` | 1 | `#EFECE4` |  |  | second concrete step |
| `--concrete-3` | 1 | `#E4E0D5` |  |  | third concrete step |
| `--concrete-line` | 1 | `#D3CEC2` |  |  | quiet divider and default border |
| `--ink-100` | 1 | `#1C1C1A` |  |  | ink step, prose subheads |
| `--ink-200` | 1 | `#262624` |  |  | ink step, prose links and secondary buttons |
| `--ink-2` | 1 | `#302F2B` |  |  | secondary text |
| `--ink-muted` | 1 | `#4F4D46` |  |  | supporting text; 8.5:1 on white (global.css note) |
| `--ink-faint` | 1 | `#6B685F` |  |  | captions; 5.6:1 on white (global.css note) |
| `--ink-pressed` | 1 | `#33322E` |  |  | pressed action ground |
| `--signal-red` | 1 | `#B3261E` |  |  | form error; today written as channels 179 38 30 |
| `--stripe-white-98` | 1 | `rgb(255 255 255 / 0.98)` |  |  | white at 98% |
| `--stripe-white-94` | 1 | `rgb(255 255 255 / 0.94)` |  |  | white at 94% |
| `--stripe-white-88` | 1 | `rgb(255 255 255 / 0.88)` |  |  | white at 88% |
| `--stripe-white-62` | 1 | `rgb(255 255 255 / 0.62)` |  |  | white at 62% |
| `--stripe-white-56` | 1 | `rgb(255 255 255 / 0.56)` |  |  | white at 56% |
| `--stripe-white-16` | 1 | `rgb(255 255 255 / 0.16)` |  |  | white at 16%, the dark footer's divider (Footer.tsx) |
| `--sign-black-45` | 1 | `rgb(21 21 19 / 0.45)` |  |  | sign black at 45% |
| `--sign-black-16` | 1 | `rgb(21 21 19 / 0.16)` |  |  | sign black at 16%, soft divider |
| `--sign-black-08` | 1 | `rgb(21 21 19 / 0.08)` |  |  | sign black at 8%, faint line and shadow |
| `--stripe-yellow-55` | 1 | `rgb(255 194 26 / 0.55)` |  |  | stripe yellow at 55% |
| `--concrete-2-80` | 1 | `rgb(239 236 228 / 0.8)` |  |  | second concrete step at 80%, built today as rgb(var(--color-bg-secondary) / 0.8) |
| `--concrete-2-60` | 1 | `rgb(239 236 228 / 0.6)` |  |  | second concrete step at 60%, built today as rgb(var(--color-bg-secondary) / 0.6) |
| `--concrete-2-40` | 1 | `rgb(239 236 228 / 0.4)` |  |  | second concrete step at 40%, built today as rgb(var(--color-bg-secondary) / 0.4) |
| `--sign-muted-on-black` | 1 | `#C9C6BC` |  |  | muted text on the black footer (Footer.tsx local remap) |
| `--diagram-region-line` | 1 | `#A8A293` |  |  | region outline stroke in the estate page chapter previews (estate.astro) |
| `--diagram-feedback` | 1 | `#B07F00` |  |  | feedback edge stroke, dashed, in the estate page chapter previews (estate.astro) |
| `--diagram-proposed-line` | 1 | `#C99700` |  |  | outline stroke of a proposed node in the estate page chapter previews (estate.astro) |
| `--diagram-proposed-fill` | 1 | `#FFF3C4` |  |  | fill of a proposed node in the estate page chapter previews (estate.astro) |
| `--print-ink` | 1 | `#111111` |  |  | print only: main text of economics pages and figures, written #111 in economics.css |
| `--print-ink-2` | 1 | `#222222` |  |  | print only: paragraphs, links, captions and fact labels on economics pages, written #222 in economics.css |
| `--ch-stripe-white` | 1 | `255 255 255` |  |  | channels of white |
| `--ch-concrete` | 1 | `246 244 238` |  |  | channels of concrete |
| `--ch-concrete-2` | 1 | `239 236 228` |  |  | channels of the second concrete step |
| `--ch-concrete-line` | 1 | `211 206 194` |  |  | channels of the quiet divider |
| `--ch-sign-black` | 1 | `21 21 19` |  |  | channels of sign black |
| `--ch-sign-black-16` | 1 | `21 21 19 / 0.16` |  |  | channels of sign black with 16% alpha |
| `--ch-pure-black` | 1 | `0 0 0` |  |  | channels of black |
| `--ch-ink-2` | 1 | `48 47 43` |  |  | channels of secondary text |
| `--ch-ink-muted` | 1 | `79 77 70` |  |  | channels of supporting text |
| `--ch-ink-pressed` | 1 | `51 50 46` |  |  | channels of the pressed action ground |
| `--ch-signal-red` | 1 | `179 38 30` |  |  | channels of the form error red |
| `--surface-page` | 2 | `#FFFFFF` | `#102733` | `#F2F7F9` | the ground of a page or section |
| `--surface-raised` | 2 | `#EFECE4` | `#17323F` | `#FFFFFF` | a card or panel one step off the ground |
| `--surface-inset` | 2 | `#E4E0D5` | `#102733` | `#F2F7F9` | a well or inset panel |
| `--text-primary` | 2 | `#151513` | `#F2F7F9` | `#102733` | body text and headings |
| `--text-secondary` | 2 | `#302F2B` | `#9EB3BD` | `#36515E` | secondary text and ledes |
| `--text-muted` | 2 | `#4F4D46` | `#9EB3BD` | `#36515E` | supporting text, labels and captions |
| `--accent` | 2 | `#FFC21A` | `#E1A51D` | `#7F5606` | accent text such as step numbers and numeral markers; must meet 4.5; today stripe yellow |
| `--accent-decor` | 2 | `#FFC21A` | `#E1A51D` | `#A87410` | decorative marks only (dashes, bullet dots, underline colour, the monogram); never text; 3:1 is enough |
| `--action-primary-bg` | 2 | `#151513` | `#E1A51D` | `#102733` | fill of the one primary button |
| `--action-primary-fg` | 2 | `#FFC21A` | `#102733` | `#F2F7F9` | label of the primary button |
| `--action-primary-bg-hover` | 2 | `#000000` | `#EDB93F` | `#1E4050` | primary button fill on hover |
| `--action-primary-bg-active` | 2 | `#33322E` | `#C48E12` | `#0A1A22` | primary button fill when pressed |
| `--action-primary-bg-disabled` | 2 | `#D3DEE3` | `#23404E` | `#D3DEE3` | disabled primary fill; no road-stripe value (today: opacity 0.65); not read yet |
| `--action-primary-fg-disabled` | 2 | `#36515E` | `#9EB3BD` | `#36515E` | disabled primary label; no road-stripe value (today: opacity 0.65); not read yet |
| `--action-secondary-bg` | 2 | `transparent` | `transparent` | `transparent` | fill of an outlined button |
| `--action-secondary-fg` | 2 | `#151513` | `#F2F7F9` | `#102733` | label of an outlined button |
| `--action-secondary-border` | 2 | `#151513` | `#6B8794` | `#65808D` | outline of an outlined button |
| `--action-secondary-bg-hover` | 2 | `#151513` | `#17323F` | `#FFFFFF` | outlined button fill on hover |
| `--action-secondary-fg-hover` | 2 | `#FFC21A` | `#F2F7F9` | `#102733` | outlined button label on hover |
| `--border` | 2 | `#D3CEC2` | `#6B8794` | `#65808D` | default border and control edge |
| `--border-strong` | 2 | `#151513` | `#9EB3BD` | `#102733` | hard rule on cards and section breaks |
| `--divider` | 2 | `rgb(21 21 19 / 0.16)` | `#23404E` | `#D3DEE3` | soft line between items |
| `--focus-ring` | 2 | `#000000` | `#F2F7F9` | `#102733` | keyboard focus outline |
| `--status-success` | 2 | `#17663A` | `#6FD09A` | `#17663A` | success message; no road-stripe value, holds the paper proposal; not read yet |
| `--status-warning` | 2 | `#8A4B00` | `#FFD166` | `#8A4B00` | warning message; no road-stripe value, holds the paper proposal; not read yet |
| `--status-error` | 2 | `#B3261E` | `#FF9B91` | `#B3261E` | error message and required mark |
| `--nav-bg` | 2 | `#FFC21A` | `#102733` | `#102733` | navigation bar ground |
| `--nav-fg` | 2 | `#151513` | `#F2F7F9` | `#F2F7F9` | navigation bar text |
| `--link` | 2 | `#302F2B` | `#7CC4E8` | `#0A5F89` | inline link text, always underlined |
| `--link-hover` | 2 | `#000000` | `#A9DBF3` | `#102733` | inline link text on hover or focus |
<!-- tokens:end -->

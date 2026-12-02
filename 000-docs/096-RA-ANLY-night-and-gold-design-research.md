# Night & Gold design research

Date: 2026-12-02. Owner: Intent Solutions web team. Tracking: issue #110. Scope: what the
redesign of intentsolutions.io should take from other engineering organisations, what it should
refuse, what the brand needs from it, and what accessibility requires of the palette.
Companion records: the audit of today's site (`093`), the tool evaluation (`094`) and the
practice (`095`).

> **Status:** research inputs, consolidated. Three agents worked independently and read-only:
> a brand strategist, a design researcher and an accessibility engineer. None saw the others'
> work. The session directing them consolidated the results and made the calls marked
> **Decision**. Nothing here has been built yet. Each finding is labelled observed (with where)
> or judgement.

## What was and was not seen

- **Reference sites were read as text, not rendered.** The researcher fetched live pages and
  published design-system sources on 2026-12-02. No colours, proportions or motion were
  observed on any live reference page. Thresholds without a quoted source are proposals.
- **Not reached:** palantir.com (only the open-source Blueprint colour file was read); the
  human homepages of Vercel and Cloudflare (both served a machine-readable version); IBM's
  design-language colour and type pages (truncated).
- **Contrast ratios were computed**, with the WCAG 2 relative-luminance formula, truncated to
  two decimals and never rounded up.
- **No browser was used for the accessibility work.** Every statement about rendered behaviour
  comes from reading source or from the harness records in `astro-site/tests/baselines/`.
- One reference page carried an instruction addressed to agents. It was ignored and is noted
  here because it is the kind of thing a research agent must report.

## Principles to take

Each is written as a rule this site can be checked against.

| # | Rule | Seen at | Confidence |
|---|---|---|---|
| 1 | The accent marks action and state; neutrals carry structure. Gold appears on the primary action, the current-location or focus state, and the mark. No section has a gold ground. | IBM Carbon colour overview; Palantir Blueprint colour source; Linear's account of its redesign | High on the mechanism. No reference states a percentage |
| 2 | Zones are separated by value steps inside one neutral family: at most two steps of night and two of paper. A section change is one step, with no change of hue. | Carbon layering; Vercel Geist colours | High |
| 3 | The dark and light poles share one temperature, and neither is pure black or pure white. | Blueprint (`#111418` to `#f6f7f9`); Carbon (`#161616`, `#f4f4f4`); Anthropic's published brand guideline (`#141413`, `#faf9f5`) | Medium |
| 4 | Long reading has fixed metrics: body 16px or more, line height 1.5 or more, a measure of 60 to 75 characters with a hard cap of 80, flush left. | US Web Design System typography; WCAG visual presentation; Carbon type sets; W3C design system | High |
| 5 | One type family. Hierarchy comes from size and a short weight ladder: three weights or fewer on a page, body at 400, the heaviest weight only at display sizes, capitals only for labels of a few words. | Carbon; Geist typography; W3C design system; Linear | High, though not universal |
| 6 | Monospace is semantic: hashes, commands and identifiers only. | Geist; Oxide | Medium |
| 7 | Proof is an identified, dated, owned, linkable artefact. | IBM Research posts; Anthropic research articles; Oxide's published design records; Thoughtworks Radar | High |
| 8 | A number carries its unit, scope and period, or it is cut. No bare stat tiles. | Stripe and Vercel homepages | Medium |
| 9 | Real figures are numbered and captioned; steps are numbered. | Linear, Oxide, Anthropic | Medium |
| 10 | Six navigation items or fewer, and one filled button in view at a time, with the same verb at the close of the page. | Anthropic (five items), Oxide (six), NIST (six) | Medium |
| 11 | Contrast is guaranteed by the system, not checked page by page: 4.5 for text, 3 for large text and focus rings, on both grounds. On paper the action colour is night, never gold. | Stripe's accessible colour systems article; Carbon | High |
| 12 | A machine-readable surface signals an engineering organisation: an `llms.txt` or a markdown alternate of key pages. | Vercel, Cloudflare | Medium. Out of scope for this redesign; recorded for later |

Rule 3 is satisfied by the palette of record: paper `#F2F7F9` is cool, like night. The warm
concrete neutrals in today's code are what break it.

## Principles to refuse

| Refuse | Why |
|---|---|
| The accent as a ground | Today's defect (`093`) |
| Another organisation's signature: a decorative grid, a gradient wave, a glow | Vercel calls its grid "a core part of the Vercel aesthetic". Borrowed signatures read as borrowed |
| Video or carousel heroes | Seen at NIST, Anthropic, CERN and Stripe. `084` already forbids video backdrops |
| Stat walls and logo strips | Seen at Stripe and Oxide. This company cannot source equivalents, and a logo implies an endorsement |
| Several accents in rotation | Breaks rule 1 |
| Decorative display variants of the type family | Breaks rule 5 |
| Neutral black with gold, glass panels, the dark-zinc look | Not seen on a fetched reference, so no citation. The ground is this repository's own record: `084` says the old zinc and orange palette "looked like every generated site" |

## What a blue-black and gold palette is mistaken for

| Mistaken for | What produces it | What avoids it |
|---|---|---|
| Finance or crypto | Metallic or gradient gold; large gold numerals | Gold flat, never a gradient; numerals in paper or night |
| Luxury | Gold headline text, centred layouts, tracked capitals, hairlines | Hierarchy from size and weight, flush left, in a workhorse sans |
| A bank, a law firm, a university crest | Night and gold with serif type and symmetrical composition | Keep the signage grammar: Overpass Black, flat fills, hard rules, the lane-line dashes. It should read as a road sign at night |
| A sports team, or hazard tape | Night and gold in near-equal blocks; weight-900 capitals; stripes | Night near black and dominant, gold rare. The lane-line motif sits closest to this trap and must stay thin |

## Brand findings

Ruling on the three directions to be built at the next gate, before any preview exists:

| Direction | Ruling | Reason |
|---|---|---|
| A. Obsidian `#101214` with gold | Off-brand | `#101214` is not in the brand palette. `084` records why a stock near-black with a warm accent was dropped. The shared estate bar is `#050506`, so bar and navigation would fuse into one black mass |
| B. Light editorial: paper ground, night ink | On-brand with changes, but against the palette's stated night role | Ownable only through type and voice; the gold mark nearly disappears above the fold. Would be mistaken for a consultancy on navy and off-white |
| C. Night & Gold, night-led with paper reading sections | On-brand with changes. The strategist's choice | Matches the palette roles as written |

What would change the strategist's mind once previews exist: a visible seam where the black
estate bar, the night navigation and a night hero stack on a phone; long reading pages that
look like night chrome bolted onto a different site; small muted text on night that fails when
measured; team photographs that look worse on night than on paper. If any holds, the fallback
is B with a night masthead. A is out unless the palette decision is reversed.

**What is ownable** (observed, in `astro-site/src/`):

- The voice and the evidence stance: "See what ran. Check what happened."
  (`pages/index.astro`), "The result, including the failures.", "Judge the receipts, not the
  résumé." (`components/Footer.tsx`). A generated site does not publish its failures.
- Overpass, set heavy, tight and flat.
- The mark, whose shape is fixed. It renders at 30px in the navigation while the partner badge
  renders up to 17rem, so on the first screen the partner's mark outweighs the company's own.
- Frame, Build, Prove, Operate, as a numbered sequence. Today it is a plain list on a panel.

**What fights it:**

- Yellow as the ground of the header, hero, closing band and phone action bar reads as hazard
  and construction, against "dependable production".
- The site has two looks: yellow-led on Home and About, white-led everywhere else.
- Two card grammars: soft grey rounded cards on the field-notes index, 2px black rules
  elsewhere.

**Survives the move from road-stripe:** Overpass and its road-sign lineage; the lane line, as
gold dashes on a dark band; flat fills, hard rules, no gradients, glows or video; the fixed
logo shape; the team-first rule.

**Goes:** yellow as a ground; sign black `#151513`; the warm concrete neutrals; yellow
underlines on white; the yellow "IS" monogram on white; stripe-yellow photograph grounds; the
"one black sign" footer; the name "Signage".

**Where gold is spent, in order,** if it may cover only a small share of any screen:

1. The mark on night: navigation, footer, the icon tile.
2. One primary action per screen: gold fill, night label. The phone shows two at once today.
3. The lane-line dashes at the base of the hero and the top of the closing band.
4. Current-state marks on night: the current navigation item, the estate-bar accent.
5. The method numerals 01 to 04, only if that section sits on night.

**Never:** on paper or white as text, underline, hairline, icon stroke or outline; as a
section ground, a photograph ground, body copy or the page heading; as a gradient, a glow or
anything metallic; on or around the partner badge, which stays unaltered; as a second button on
the same screen. On paper, emphasis is weight, night ink, or blue for links, and a button is
night.

**Visual emphasis on the founder** (flags only; copy is out of scope for this work). On About,
one person has a prose block and profile links and the other four have none. The homepage team
section is fourth of five, with 72px photographs beside a monogram of up to 9rem. The redesign
should give the people more weight than the monogram, with equal treatment.

## Accessibility findings

### The palette, computed

| Foreground | On night `#102733` | On obsidian `#101214` |
|---|---|---|
| paper `#F2F7F9` | 14.29 | 17.38 |
| white | 15.44 | 18.77 |
| gold `#E1A51D` | 7.05 | 8.58 |
| muted-on-night `#9EB3BD` | 7.08 | 8.61 |
| blue `#0A5F89` | 2.21, fails | 2.69, fails |

| Foreground | On paper `#F2F7F9` | On white |
|---|---|---|
| night | 14.29 | 15.44 |
| muted `#36515E` | 7.79 | 8.41 |
| blue | 6.45 | 6.97 |
| gold | 2.02, fails | 2.18, fails |

Every pair the palette intends clears 4.5:1. Obsidian gives higher ratios than night on every
pair, so contrast does not decide between them. On a gold button only a night (7.05) or
obsidian label is legible; white on gold is 2.18.

### Tokens the palette does not define and the site needs

Proposed by the accessibility engineer, all computed. They are inputs to the token file, not
yet brand colours; the ones adopted will be recorded in `084`.

| Token | Value | Ratio |
|---|---|---|
| Link on night | `#7CC4E8` | 8.02 on night |
| Link on night, hover | `#A9DBF3` | 10.37 |
| Link on paper | blue `#0A5F89` | 6.45 on paper, 6.97 on white |
| Accent text on paper (gold is banned there) | bronze `#7F5606` | 6.00 on paper, 6.48 on white |
| Accent rule on paper, 2px or thicker | `#A87410` | 3.76 on paper; never body text |
| Gold button on night: hover, active | `#EDB93F`, `#C48E12` | night label 8.53, 5.31 |
| Night button on paper: hover, active | `#1E4050`, `#0A1A22` | paper label 10.21, 16.42 |
| Disabled, on night | fill `#23404E`, label `#9EB3BD`, border `#6B8794` | label 5.03; border 4.05 against night |
| Disabled, on paper | fill `#D3DEE3`, label `#36515E`, border `#65808D` | label 6.14; border 3.86 against paper |
| Control boundary | `#6B8794` on night, `#65808D` on paper | 4.05, 3.86 |
| Decorative divider | `#23404E` on night, `#D3DEE3` on paper | 1.40, 1.26, by design |
| Focus ring | paper on night; night on paper and white; 3px with a 3px offset | 14.29 either way |
| Success | `#17663A` on paper, `#6FD09A` on night | 6.48, 8.20 |
| Warning | `#8A4B00` on paper, `#FFD166` on night | 6.29, 10.70 |
| Error | `#B3261E` on paper, `#FF9B91` on night | 6.05, 7.60 |

Notes that shape the build:

- **Links need an underline on both surfaces.** No link colour in the family reaches 3:1
  against the text around it (link on night against paper text is 1.78; blue against night text
  on paper is 2.21). Colour alone cannot identify a link.
- **Gold and muted-on-night have the same luminance** (1.00:1 against each other). Gold text
  beside muted text is distinguishable only by hue.
- **Disabled states use explicit tokens, not opacity.** WCAG exempts inactive controls from
  contrast, but the contact form's disabled button carries information ("Sending..."), so its
  label is treated as text.
- **A white input on a paper page is 1.07:1**, so the fill is never the boundary; the border
  token is required.
- **Warning cannot be told from the brand family by colour.** Every status needs an icon and a
  word.
- **No gold focus ring.** A gold ring on a gold button is 1.00.

### Risks the redesign must not carry over or create

| WCAG | Risk | Where today |
|---|---|---|
| 2.4.7, 1.4.11 | Every focus ring is sign-black or black. On night that is 1.18:1 and 1.36:1: invisible. One rule uses `!important`, which blocks a per-surface override, and one in the footer is an unscoped global rule | `index.astro`, `SiteNav.astro`, `global.css`, `contact.css`, `Footer.tsx` |
| 2.4.1 | There is no skip link. Fifteen links precede the main content on every page. axe passes this on the landmark alone | `Layout.astro` |
| 2.4.11 | The fixed phone action bar is about 71px tall and there is no bottom scroll padding, so a focused link can sit under it | `index.astro`, `global.css` |
| 2.4.11 | The phone menu stays open when focus tabs past its last link, covering what now has focus | `SiteNav.astro` |
| 2.5.3, 4.1.2 | The menu toggle shows "Menu" and is named "Open navigation", and keeps that name while open | `SiteNav.astro` |
| 1.4.1 | Links told from text by colour alone on About, How it works and Alliance | axe baseline |
| 1.4.3 | The yellow monogram on white, 1.61:1. In gold on paper it would be 2.02 | `index.astro` |
| 1.4.3 | One error colour for every surface: 2.36:1 on night | `global.css`, `contact.css` |
| 1.4.11 | No `color-scheme` is declared, so native select arrows, autofill and scrollbars render light inside a night section. The navigation logo is a black image, invisible on night. The partner badge has its own light fills and must be checked on night | `global.css`, `SiteNav.astro`, `index.astro` |
| 2.5.8 | 35 targets under 24px at phone width | tap-target baseline |
| 1.4.10 | `overflow-x: clip` turns any overflow into lost content, not a scrollbar | `Layout.astro` |
| 1.4.12 | Navigation links cannot wrap; with user text spacing between about 851px and 1100px the row may overflow and be clipped | `SiteNav.astro` |
| 3.3.1, 3.3.3 | The request-type select shows a raw validator message when left empty: `Invalid option: expected one of "consulting"\|"learn"\|"colab"\|"other"`. Reproduced | `Contact.tsx` |
| 3.3.1 | If a browser autofills the hidden honeypot field, validation fails, nothing is shown and submit silently does nothing | `Contact.tsx` |
| 3.3.3 | "invalid email address" gives no format; the message for a short description hides the 10-character minimum | `Contact.tsx` |
| 4.1.3, 2.4.3 | "Sending..." is a label on a disabled button, not a status message; after "Send another request" focus falls to the page body | `Contact.tsx` |

### What axe can and cannot decide

WCAG 2.2 has 55 Level A and AA success criteria (31 A, 24 AA); 4.1.1 Parsing was removed. With
the tags this repository uses, axe-core 4.14.1 runs 64 rules. **No criterion is fully decided
by axe.** It can find some failures of 21 criteria and has no rule at all for the other 34.

- **Partly covered (21):** 1.1.1, 1.2.2, 1.3.1, 1.3.5, 1.4.1, 1.4.2, 1.4.3, 1.4.4, 1.4.12,
  2.1.1, 2.2.1, 2.2.2, 2.4.1, 2.4.2, 2.4.4, 2.5.3, 2.5.8, 3.1.1, 3.1.2, 3.3.2, 4.1.2.
- **Not covered (34):** 1.2.1, 1.2.3, 1.2.4, 1.2.5, 1.3.2, 1.3.3, 1.3.4, 1.4.5, 1.4.10, 1.4.11,
  1.4.13, 2.1.2, 2.1.4, 2.3.1, 2.4.3, 2.4.5, 2.4.6, 2.4.7, 2.4.11, 2.5.1, 2.5.2, 2.5.4, 2.5.7,
  3.2.1, 3.2.2, 3.2.3, 3.2.4, 3.2.6, 3.3.1, 3.3.3, 3.3.4, 3.3.7, 3.3.8, 4.1.3.

The release report lists all 55 and marks each automated-pass, manually-verified, not-verified
or not-applicable with the reason. An "automated-pass" on a partly covered criterion means the
tool found no failure, which is weaker than the criterion being met; the report says so.

**Needs a person:** a screen-reader pass on the menu, the footer and the form; voice control
("click Menu"); a keyboard pass on each surface, including a gold button; 320px and 400% zoom;
text spacing; focus entirely hidden under the phone bar or the open menu; a colour-vision
review of the status colours; legibility of small gold text on night; a ruling on captions for
the About film; real iOS Safari and Android Chrome.

## Decisions made on the open questions

| Question | Decision | Why |
|---|---|---|
| Is gold a link colour on night? | No. Links on night are `#7CC4E8`, underlined. | Gold passes the ratio but has the same luminance as muted text, and rule 1 reserves it for action, state and the mark |
| Add a skip link? | Yes, in the implementation gate. | Fifteen links before the content on every page |
| How much gold on a first screen? | Working target: 5% or less on the five key routes at 390 and 1440. To be confirmed against the three measured previews before it becomes the budget of record. | The researcher's proposal; no reference states a number. Today the inner pages are near 7% from the navigation bar alone, and Home is 74% |
| One filled button in view? | Yes. The phone action bar must not repeat a button already on screen. | Rule 10, and the strategist's gold order |
| The estate bar's sideways scroll under 720px (reflow) | Not decided here. Recorded as an estate finding. | The bar's source is shared by every property and is not changed by this work |
| The form's validator messages, honeypot and status announcements | Fix in the implementation gate. | They are defects today, independent of the palette, and the form is being re-surfaced anyway |
| Founder emphasis in copy | Out of scope. Visual weight of the team section is in scope. | This work changes how the site looks, not what it says |

## What the amendment to `084` must state

Rules, to be written when the direction is confirmed:

- **Palette roles** as the brand kit records them: night for navigation, hero, closing and
  footer, and for ink on light grounds; gold for the logo on dark, the primary action and
  highlights; blue for links on light; paper as the reading ground; white for cards; the two
  muted tones. The warm neutrals are retired.
- **Gold rule:** gold sits on night. Never gold text or thin gold lines on paper or white.
  Never a ground.
- **Surface rule:** every section declares `night` or `paper`, and tokens resolve per surface.
  No light and dark toggle and no `prefers-color-scheme` switch. No third ground.
- **Logo:** shape fixed; gold on night, night on paper; the icon is the gold-on-night tile. The
  black and yellow mark images are retired. Name where the kit copies live and how they are
  checked.
- **Type:** Overpass only. State whether a monospace face is allowed for code and receipts; the
  Big Brain pages use one today and `084` is silent.
- **Motif:** the lane line, as gold dashes on night.
- **Team photographs:** one treatment on a named non-gold ground.
- **Estate bar:** the site's accent in the bar becomes gold; its ratio on the bar's `#050506`
  is measured and recorded. Nothing else in the bar changes.
- **What it supersedes** in the road-stripe amendment, and what stands.
- **Other properties** keep their own palette, type and header. None adopts Night & Gold as a
  side effect.

Already out of date in `084`, to correct in the same amendment: the line still describing an
orange mark, Syne, Inter and charcoal; the network labels that `088` superseded; the line
permitting light and dark variation; the property list, which omits two properties; the proof
example, which names an artefact the homepage no longer shows.

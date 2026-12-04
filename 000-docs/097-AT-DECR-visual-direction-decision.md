# Visual direction decision: Night & Gold, night-led

Date: 2026-12-02. Owner: Intent Solutions web team. Tracking: issue #110. Status: decided;
implemented by the redesign pull request that carries this record. Authorities: `000-docs/084`
(brand family contract, amended in the same pull request), `000-docs/096` (research),
`000-docs/095` (practice).

## Decision

The company site adopts **direction C: Night & Gold, night-led**. Night (`#102733`) carries the
navigation, title blocks, closing block and footer. Paper (`#F2F7F9`) carries reading. Gold
(`#E1A51D`) is an accent on night only: the mark, the one primary action, and thin signature
marks. There is no light or dark toggle; a section declares its surface.

The owner delegated the choice on 2026-12-01 ("pick what you think is best. We're only changing
intentsolutions.io."). The decision was made by the directing session on the evidence below and
is open to reversal by the owner at the release stop.

## What was compared

Three builds of the real site, from the same pages, on a preview branch that is not merged.
A build-time switch selected the direction, so every measurement ran on working pages.

| | Direction | Summary |
|---|---|---|
| A | Obsidian and gold | The values proposed to us, as given: neutral near-black `#101214`, graphite `#1C2025`, gold `#EABF45` |
| B | Light editorial | Paper ground throughout, night ink, night primary action, night chips for cards |
| C | Night & Gold, night-led | Kit night for chrome and title blocks, paper for reading, gold primary action on night |

### Measurements (same checks, each build)

| Check | Before (production) | A | B | C |
|---|---|---|---|---|
| Accent colour, share of home first screen, 1440 wide | 73.6% | 1.0% | 0.5% | 1.0% |
| Accent colour, share of home first screen, 390 wide | 73.9% | 2.4% | 0.3% | 2.4% |
| axe findings (elements), 30 route and width cells | 86 | 25 | 25 | 25 |
| Elements wider than the viewport | 0 | 0 | 0 | 0 |
| Tap targets under 24px / under 44px (phone cells) | not comparable | 33 / 181 | 33 / 181 | 33 / 181 |

The 25 remaining axe findings were identical in all three: 18 colour-contrast findings on
comment text in field-note code blocks, 4 target-size findings on the estate page, 3 scrollable
regions on an economics chapter that a keyboard could not reach. The numbers do not separate
the directions except on accent area. None of this is a statement of WCAG conformance.

## Reviews

Reviewers received a bundle with neutral labels (P, Q, R), screenshots at desktop and phone
widths, and the measurements. They were not told who built which option or which was preferred.
The author's rationale was withheld until the blind reviews were back. The key (P = C, Q = A,
R = B) was held by the directing session.

| Reviewer | First choice | Verdicts |
|---|---|---|
| Brand strategist | C | A off brand; B and C on brand with changes |
| Mobile UX specialist (emulated phones) | A | C close second, B third |
| Accessibility engineer (visible risks only) | B, narrowly | Differences small; says a person could reorder them |
| Independent design critic, blind | none | REVISE on all three; A most serious defect, C narrowest |
| Second model family, blind | C | B close second, A third |
| The author (visual design specialist) | C | B a closer second after rework |

### Disagreements, verbatim

The reviews did not converge. These are the statements that pull against the decision or
against each other, as written (labels as the reviewers saw them).

- Mobile UX specialist, choosing A: "Q, on the strength of the emulated screenshots: highest
  contrast, the clearest single gold CTA, framed team portraits, no light/dark switching. Its
  weakness is that surfaces barely change down the page, so scrolling is monotone. P is a close
  second: better section structure, a pale reading surface for long copy and the same gold CTA,
  but its dark team portraits dissolve into the cards. R is third: the CTA has no colour accent,
  the Select badge tile has about 1.08:1 contrast against the page, and secondary outlines look
  faint."
- Accessibility engineer, choosing B: "R, narrowly. Its text pairs are all at 6.45 or more, and
  in R the body copy and links sit on paper, where the link colour is a distinct hue and not the
  ink. It also uses the least gold (0.3% at phone home), has no text over gold, and keeps long
  reading on a light ground. Q has the highest raw contrast, but a fully dark reading experience,
  1.14 card steps, and links that match body ink make its non-numeric risks slightly higher. P
  sits between them, with the most surfaces to maintain. The three options differ by small
  amounts, and a person with a keyboard, screen reader and low-vision users could reorder them."
- Brand strategist, choosing C: "The only option that follows the kit's palette roles as
  written, while keeping the seam clean and the reading pages coherent." On B: "the brand nearly
  disappears above the fold on the phone".
- Independent critic, declining to choose: "The ordering is about how bad each surface failure
  is, not how many items fail. R has the cleanest gold handling and the least gold. P's surface
  problem is the smallest. Q has the most serious single defect: none of its grounds are night
  or paper." And: "Most serious single defect: Q. Its whole surface system sits outside the
  palette ... a system-wide failure, not a component fix."
- Second model, ranking C first: "Best fit for an engineering *services* company. The navy
  opening makes the request clear, and the light proof and reading sections give buyers room to
  inspect the work." It added: "I'm moderately confident in P over R and more confident in
  putting Q third for this brief."

### Author claims the critic contradicted

After the blind pass the critic read the author's rationale against the measurements. Two
claims made for C did not hold and are not relied on here:

- That the 2.4% at phone width was caused by "hero gold button plus action bar". The figure is
  real; the cause is wrong. No action bar is on the first screen. The gold is the estate bar's
  accent, the mark and the hero button.
- That C was "the only direction where the brand's own colours, the reading comfort and the gold
  budget all hold". B also holds the gold budget, at a lower figure, with kit colours.

## Why C

1. It is the only direction that uses the palette roles as the brand rules assign them
   (night for navigation, title blocks, closing and footer; paper for reading). A leaves the
   palette; B reverses the roles.
2. Both blind critics, from two model families, put it first or found its failure the
   narrowest. Its named defect (a white third ground on alternate sections) is a component fix.
3. It keeps one accented decision point. In B the request button shares its colour with the
   diagram and the navigation, and the second model found the accent "missing at a decision
   point".
4. It is the decision of record for the brand kit (logos, fonts and palette already built).

## Why not A

Neutral near-black with gold is the look `096` lists under principles to refuse and `084`
retired. Two reviewers independently read it as a developer-tools or dark-mode product site;
the critic scored it not ownable. Its real strengths were contrast and framed portraits. The
portrait framing is carried into C.

## Why not B

B has the calmest reading pages, the least gold and the fewest visible accessibility risks. It
loses on recognisability: the brand thins out on a phone first screen, and the primary action
has no accent. It is the fallback if the owner rejects the night-led first screen. One finding
in its favour is kept for a later look: its solid night diagram tiles were called "the strongest
version" of the homepage diagram.

## Changes required of C before release

From the reviews; each is implemented in the redesign pull request or listed there as open.

1. Remove the white ground on alternate sections. Two grounds only; white is for cards.
2. The team must outweigh the monogram: larger portraits on a framed tile, a smaller "IS" mark.
3. Brighter explanatory text on night cards (the homepage diagram).
4. Form errors mark the field as well as the message; example text must not look typed.
5. The phone menu shows its open state and how to close it.
6. Code blocks in field notes meet contrast.
7. Quiet outlined buttons get a visible border; the small links under the hero get a 24px target.
8. The partner badge is the brightest block on the night first screen. It may be resized, not
   restyled.

## Weaknesses accepted

- The measurements cannot rank directions on accessibility; the accessibility reviewer's
  narrow preference for B stands unrefuted. C carries the most surface pairs to keep in
  contrast, which is why the contrast matrix covers every pair on both surfaces.
- The phone reviewer's preference for A was made on emulated screens. No direction was judged
  on a real device.
- All reviewers except one were instances of one model family. The second-family review agreed
  on the ranking, which reduces but does not remove the shared-blind-spot risk.
- Whether buyers notice the evidence, understand the offer and send a request was not tested
  with buyers.
- The shared estate bar still uses its own older palette, clips its last link at phone width
  and draws a gold focus ring. It is shared by six sites and is not changed from this
  repository.
- The About film's opening frame shows the earlier orange mark. Re-cutting the film is
  separate work.

## Evidence

The reviews are recorded in `098`, with the author's withheld rationale. The three builds are
on the branch `preview/directions`, which is pushed for reproduction and is never merged. A
private contact sheet of all three directions was prepared for the owner.

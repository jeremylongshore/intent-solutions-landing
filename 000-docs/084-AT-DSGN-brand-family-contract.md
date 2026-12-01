# Intent family: shared presentation contract

Date: 2026-09-12. Status: approved for implementation by the owner. Customer-first messaging and the individual route breakdown were subsequently approved. See 085 for route responsibilities.
Inputs: [brand research](082-RA-ANLY-brand-estate-research.md), independent Impeccable critique and technical audit.
Tracking: `bd_000-projects-dxtq.11` and `.4`.

## Preserve

The master site retains its owned orange arrow mark, Syne display lettering, Inter body text, charcoal surfaces, and direct operating language. Adjust the layout around the loaded font so words fit and the primary action is easy to find. Keep the four-step Frame, Build, Prove, Operate sequence.

JeremyLongshore.com remains a separate founder expression with its existing portrait, Geist typography, neutral/silver/amber system and rounded controls. Its Impeccable polish is merged in PR44. Do not roll the corporate shell into that site as a side effect.

## Shared responsibilities

| Element | Required behavior | Permitted variation |
|---|---|---|
| Master attribution | Intent Solutions name points to the company homepage; owned favicon and social assets | Product name may sit beside the master mark |
| Network destinations | Canonical URLs and consistent labels: Company, Labs, Evals, Demos, Learn, Omarchy | Compact navigation may place the complete directory in a menu/footer |
| Current location | Text plus accessible current-property state | Underline, label or border; never color alone |
| Tokens | Neutral surfaces, semantic action/focus colors and readable contrast | Light/dark and product-specific accents suited to the task |
| Controls | Visible keyboard focus, practical touch areas, predictable link and menu behavior | Shape may follow the product identity |
| Voice | Mechanisms and verified work; company `we`, founder `I` | Technical depth follows the reader and context |
| Proof | Link to an identifiable artifact, with source and freshness where relevant | Result excerpt, real screenshot or working demo |
| Legal/footer | Maintained destinations and clear owner | Layout and density vary |

Keep product controls familiar: Learn favors reading/practice, Labs evidence inspection, Evals reference material, Demos interaction, and Oma plugin discovery. Avoid inserting the company sales flow into these tasks.

## Master page refinement

First, repair headline clipping and the mobile menu; increase network touch areas and muted-label contrast. Next, replace the Astro favicon and obsolete social image with approved owned assets. These are bounded correctness fixes and do not require an identity redesign.

The structural proposal is: a fitting hero and primary action; one genuine proof specimen; compact routing by visitor job; the four-step method; accountable team context; closing request. Supporting network links remain available without repeatedly asking the reader to choose between the same properties. Use Demos consistently rather than alternating Demos and Catalog.

Selected proof: the public Labs jrig bundle `sha256-4668fdaa17dc9d7b330fe84886fb69535516cf39226c030b001571cf818d25b1`, inspected 2026-09-12. It records a failed databricks-cluster-forensics gate evaluated at 04:06:46.451 UTC. The page labels it as one dated result, not a verdict on the entire system or proof of a customer outcome. Do not imply a verified transparency anchor.

## Review boundaries

Preserve the four pre-existing local master-file changes until their intent and upstream status are reconciled. The current live founder block and local team block are different revisions, not interchangeable facts. The proposed contract does not authorize silently replacing factual copy or expanding product claims.

Validate the rendered headline at 320/390/768/1440px and 200% text scaling, including element bounds inside overflow-hidden containers. Verify the menu closes after an anchor choice and Escape, keyboard focus remains usable, and any new proof specimen has an accurate destination. Recheck metadata and served icon bytes after release.

Beads contains the implementation tasks and dependency gates; this file records the proposed contract rather than a parallel task list.

## Contact and mobile footer correction — 2026-10-14

Owner screenshots exposed content clipped inside the contact section despite a passing page-width assertion. The contact surface now uses one introduction, a form-first mobile layout, a compact ordered process, and the shared charcoal/orange tokens. It has no decorative video, fixed three-column process cards, repeated large heading, or standalone cards for email and location. Name/email and company/phone pair only where space permits; fields remain at least 16px and keyboard focus stays visible. Confirmation persists until the visitor chooses to start another request.

The owner selected `support@intentsolutions.io` as the public company contact address, including form recovery, no-JavaScript instructions, About/Support, editorial contact links and the footer. This changes the public destination only; it does not reconfigure the mail service or form delivery. Mobile footer navigation uses native, collapsed Network/Company disclosures with 44px link targets; desktop navigation remains expanded.

Verification must measure contact descendants and text against their containers, not only document width. Exercise footer disclosures with the keyboard, form failure/retry and persistent confirmation with intercepted requests, no-JavaScript email access, and 200% text scaling. Track the audit and deployment in `bd_000-projects-v62z`.

## Road-stripe identity amendment — 2026-11-28

The owner replaced the charcoal, orange, Syne and Inter presentation of the master site. The
reason: the old palette was Tailwind's stock zinc-950 with orange-500, set in two of the most
common AI-builder faces, so the company looked like every generated site. Decided in session:
direction B ("Signage"), chosen from two mockups; "it doesn't need to stay black".

What now holds for the master site (`intentsolutions.io`):

| Element | Contract |
|---|---|
| Ground | White page (`#FFFFFF`); concrete panels (`#F6F4EE`) for quiet sections |
| Signage | Stripe yellow (`#FFC21A`) for the header bar, homepage and About hero, closing block and highlights |
| Type and rules | Sign black (`#151513`); 2 px black rules on cards and section breaks |
| Primary action | Sign-black button with a stripe-yellow label (11.3:1) |
| Faces | Overpass for display and body (open-source, Highway Gothic lineage); one family, weights 400 to 900 |
| Motif | The lane line: a black band with stripe-yellow dashes under the hero and over the closing block |
| Footer | The one black sign on the page, with the yellow mark; its tokens are re-pointed locally |
| Never | Yellow text on white (1.6:1); gradients, glows, cosmic or video backdrops |

**The logo is the logo.** The arrow-and-nodes mark keeps its exact shape; only its colour changes:
black on yellow (`/images/logo-mark-black.png`), yellow on black (`/images/logo-mark-yellow.png`,
favicon). Never redraw, replace or reshape it.

**The site is about the team.** Team photos share one treatment: subject cut out, stripe-yellow
ground, the same square head-and-shoulders crop (`/images/team/stripe/`). Source cutouts are kept
outside the repository so a new ground can be rendered without re-cutting.

Supersedes, for the master site only: the "Preserve" line's orange, Syne, Inter and charcoal. The
owned mark, direct operating language, shared responsibilities table and review boundaries stand.
JeremyLongshore.com keeps its own founder expression. The operating and financial atlas diagrams
stay dark figure panels, recoloured from navy and peach to warm neutrals and stripe yellow at their
sources (`src/diagrams/`, `scripts/build-financial-diagrams.mjs`); the generated atlas pages follow.
The shared estate bar (000-docs/088) keeps its own palette until it is rolled estate-wide.

**2026-12-01 follow-up.** The master site sets the one thing 088 lets a carrier vary: its
current-property accent in the estate bar is now stripe yellow (`--estate-accent:
var(--intent-stripe)`, 12.6:1 on the bar). The bar's mono capitals and shared palette stay, per
088's October 26 addendum. The homepage hero's door links now lead with "Meet the team", which
jumps to the team section (`#team`).

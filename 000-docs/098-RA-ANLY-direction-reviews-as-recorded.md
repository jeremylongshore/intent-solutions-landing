# Direction reviews, as recorded

Date: 2026-12-02. Owner: Intent Solutions web team. Tracking: issue #110. This is the evidence
appendix to `097` (the visual direction decision). The second-model review is verbatim. The
other reviews are the directing session's condensed record of each reviewer's report: findings
are kept, repeated shared measurements are not, and text in quotation marks is the reviewer's
own wording.

Reviewers saw neutral labels. The key, held by the directing session: **P = C** (Night & Gold,
night-led), **Q = A** (obsidian and gold), **R = B** (light editorial). The bundle held twelve
images per option (first screens at 1440 and 390, an emulated WebKit phone, full pages for home,
About and a field note, the open phone menu, form errors, keyboard focus) and one measurements
file per option. Full-page captures were capped at 7,000px tall, so detail far below the fold
was not legible to reviewers; the critic says so.

## Brand strategist

Blind to authorship and preference. Read-only.

STATUS AUTHORITY_STALE (084 not amended). Shared problems (do not separate options): About film
frame shows the mark in orange on black; homepage team section: large "IS" monogram outweighs five
~60px photographs, founder listed first and named; phone Privacy page shows no site nav row;
axe/tap/focus identical across options.
P: ON_BRAND_WITH_CHANGES. Night ground, gold accent 1.0% / 2.4%; links light blue underlined.
Check that warm tones on paper (monogram, 01-04 numerals, link underlines) are bronze not gold.
Ownable: kit blue-black; gold lane-line dashes; mark in gold on night; Overpass heavy flush left;
the work/evidence/operation diagram. Could be anyone: hairline-outlined cards on navy; 2x2 link
grid. Mistaken for: a dev-tool or infrastructure startup (outlined cards on navy); not a bank or
luxury brand. Gold on first screen = exactly 096's order 1-4. Seam: #050506 bar steps visibly to
night nav; clear on phone, no fusing. Long pages read as one site. Best change: make the people
outweigh the monogram (larger, equal photographs); verify warm tones on paper are bronze.
Q: OFF_BRAND. Neutral near-black and charcoal, not kit Night; 096 refuses neutral black with gold;
084:55-56. Mistaken for a dark-mode dev tool or crypto site; yellow dashes on black edge toward
hazard tape. Adds a gold "Browse all demos" button lower on the page where P and R use night.
Seam: three neutral blacks stack into one mass broken by a grey band = the fusing 096 predicted.
Long pages dark for 7,000px; code blocks barely separate from the page. Best change: replace the
ground with kit Night, which turns Q into P.
R: ON_BRAND_WITH_CHANGES. Paper ground, night ink, night primary button (correct per DESIGN.md).
Runs against the kit's stated night role for hero and closing. Ownable: mark, type, diagram; here
the diagram is filled night tiles, "the strongest version of it"; palette alone reads generic navy
on off-white. Mistaken for a consultancy or SaaS documentation site. Gold 0.5% / 0.3%; on phone
only the mark and bar accent; "the brand nearly disappears above the fold on the phone", partner
badge's cream panel blends into paper. Seam: cleanest two-step of the three. Long pages fully
coherent. Best change: put the hero on night, which is effectively P.
CHOICE: P. "The only option that follows the kit's palette roles as written, while keeping the
seam clean and the reading pages coherent." R close behind: cleaner on paper but less ownable,
brand thins on the phone. Q out while the palette decision stands.
Would change mind: P's warm elements on paper being #E1A51D and removing them weakening P more
than R; real-device captures showing bar/nav/hero fusing on P; side-by-side crops showing team
photographs read clearly better on paper.
Not checked: images 01, 03, 05, 08, 09, 10; exact hex values. Process note: used Bash read-only
twice although its role file lists no Bash.

## Mobile UX specialist

Blind. Every statement is from emulated viewports.

CHOICE ON A PHONE: Q. "Q, on the strength of the emulated screenshots: highest contrast, the
clearest single gold CTA, framed team portraits, no light/dark switching. Its weakness is that
surfaces barely change down the page, so scrolling is monotone. P is a close second: better
section structure, a pale reading surface for long copy and the same gold CTA, but its dark team
portraits dissolve into the cards. R is third: the CTA has no colour accent, the Select badge tile
has about 1.08:1 contrast against the page, and secondary outlines look faint."
First screen (all three): chrome ~110 of 844px (13%): black bar 44px with "DEMO" cut off at the
right edge, site nav 66px. P: gold button dominant (~7.1:1 vs page), body ~7.1, links ~8,
secondary border ~4. Q: gold ~10.8, body ~9.4, clearest single target. R: navy button on pale
(~14:1) obvious but no colour accent and matches the nav bar; partner badge tile cream on pale
~1.08:1 so its edge nearly dissolves.
Thumb reach (all): primary mid-screen y 430-474, 44px tall; Menu top right, hardest zone; three
small links 13-14px text, hit boxes look 16-20px tall, two on first row ~24px apart, mis-taps
plausible (visual estimate).
Whole homepage: P two pale/dark flips, clearest structure. Q all dark, near-black and charcoal
barely differ, long scroll monotone, "IS" mark a muddy olive and dim; team portraits framed so
stay defined. R pale top to bottom; hero cards solid navy. Common: text edges jump between
12/32/37px across cards; ~100px empty before the steps; team portraits (~70px) with dark
backgrounds blend into the dark cards in P and R (Pablo and Tim most) while Q's border keeps them
defined.
Menu (08): clearly a menu; hero behind is not dimmed; "Menu" label does not change and no visible
close control. P adequate; Q panel nearly the page colour, weakest; R strongest separation.
Form (09): fields 48-50px, text ~16px; errors ~13px readable, each starts "Error:"; the invalid
field's border is identical to a valid field's (flagged only by text). Focus ring thick and
high-contrast in all.
WebKit vs Chromium: no layout difference seen. Action bar: not visible in any still; blank strip
~70px under the footer in page colour (padding reserved for the bar).
Common problems: Menu top-right; small links under 24px; bar clips "DEMO"; no backdrop or close
control on the menu; invalid fields flagged only by text; axe/focus identical.
Needs a real device: address-bar collapse, safe areas, fixed bar behaviour, keyboard over the
form, momentum scrolling under sticky nav, real hit areas, OS text size 200%, the bar's sideways
swipe, menu open/close and focus order.

## Accessibility engineer

Blind. Ratios computed from screenshot pixels; no browser run. Nothing here says any option is conformant.

CHOICE (fewest visible risks): R, narrowly. "Its text pairs are all at 6.45 or more, and in R the
body copy and links sit on paper, where the link colour is a distinct hue and not the ink. It also
uses the least gold (0.3% at phone home), has no text over gold, and keeps long reading on a light
ground. Q has the highest raw contrast, but a fully dark reading experience, 1.14 card steps, and
links that match body ink make its non-numeric risks slightly higher. P sits between them, with
the most surfaces to maintain. The three options differ by small amounts, and a person with a
keyboard, screen reader and low-vision users could reorder them."
Sampled pairs. P: headline 14.29; lede 7.08; links 8.02; primary label 7.05; outlined edge 4.05;
card edge 7.08; card body on #17323F 6.15; form: placeholder 7.79, field border 4.17/3.86, error
6.53. Q: headline 17.18; lede 9.44; links 17.18 (same as ink); primary label 10.76; outlined edge
4.35; card body 8.23; error 8.06. R: headline 14.29; lede 7.79; links 6.45; primary label 14.29;
outlined edge 3.86; night card body 7.08.
Failing or borderline in all three: code comments in the field-note code block #68747D on #24292E
3.06 (the axe set); "quiet" outlined buttons on economics and Big Brain (Presentation view, Print
chapter, Request a team brain) border vs ground approx P 2.05, Q 1.97, R 1.64 (from JPEG, needs
re-measure); decorative marks bronze #A87410 on paper 3.76 (P, R), #896500 on #101214 3.5 (Q),
pass 3, not text.
Focus (10): shows the estate bar's own ring on "EXPLORE": gold #E1A51D ~2px on #050506, ~9.31,
overlapping the first and last glyph; identical in all three; it is the shared bar's ring, not the
site's. The site ring seen only on a form field (09): #102733 3px with 3px gap on white 15.44 (P,
R); #F5F5F2 on #1C2025 14.98 (Q).
Links in running text: underlined on every surface seen, all three. Link vs surrounding text: P
1.13, R 1.2, Q 1.81; underline is the only cue everywhere.
Form errors (all three, with source read): each error is a role=alert paragraph starting "Error:";
aria-invalid and aria-describedby set; messages specific. Non-colour cue is only the word: the
invalid field's border is identical to a valid field's; no icon; no summary; three errors announce
as three alerts. Placeholder uses --text-muted at opacity 1 so it looks nearly like typed text
(1.83 against the value colour in P and R).
Menu (08): nothing clipped; readable (12.43 P/R, 14.98 Q); "Menu" label does not change to
"Close", no X; other ways to close exist in source (Escape, outside click, link click, focus
leaving) but are not visible.
measurements.json: everything identical across options except gold area.
Risks a tool would not flag: quiet buttons (weakest in R); estate bar clipped on phone, ~11px
letter-spaced mono, ring overlaps glyphs; small text ~12-13px in several places; card step
1.14-1.15 in P and Q relies on its border; Q: full dark long-form page, code block against page
1.27, links same colour as ink; R: partner badge cream panel nearly merges with paper; P: most
surface pairs to keep consistent, lowest raised-surface supporting text 6.15.
Needs a person: keyboard (tab order, skip link, Escape and focus return, focus visibility per
surface, economics scroll containers); screen reader (three simultaneous alerts, landmarks,
asterisk and "Error:" reading, current page in nav); zoom 200/400 and text spacing; real phone;
colour-vision check; About video captions and autoplay.

## Independent design critic, blind pass

No author rationale supplied.

All three: VERDICT REVISE. RATIONALE_HANDLING: not supplied. AUTHORITY_STALE (084).
"The ordering is about how bad each surface failure is, not how many items fail. R has the
cleanest gold handling and the least gold. P's surface problem is the smallest. Q has the most
serious single defect: none of its grounds are night or paper."
Shared measured defects (identical in all three, do not separate options): axe 25 (18
colour-contrast on field-note code spans; 4 target-size on estate; 3 scrollable regions on the
economics chapter); tap 33 under 24px, 181 under 44px; estate bar "Demos" link at x=375 outside
the viewport on 4 routes; contact textarea off screen; overflow 0.
P: 1 measured contrast failure (code spans). 2 "A third ground": "The tools can change" on Home
and "The company in 30 seconds" on About sit on a ground visibly lighter than the paper next to
them; reads as white used for a whole section where 096 allows white only for cards and says "No
third ground". 3 The team is outweighed: "IS" monogram far larger than the team photo cards; team
section fourth of five. 4 The partner badge is the brightest block on the night first screen and
draws the eye second, ahead of the company mark. 5 Gold on paper unverified at this resolution
(ochre marks: underlines, 01-04 numerals, monogram, contact numerals; bronze allowed, gold
banned). 6 Shared estate-bar: gold focus ring on the bar (096 says no gold focus ring); sideways
scroll at 390; About film poster orange mark. Table: gold area PASS (1.0/2.4); gold role NOT
CHECKED; text contrast FAIL; surface discipline FAIL (third ground); hierarchy PASS; subject FAIL
(monogram); logo/bar NOT CHECKED; ownable PASS (lane-line dashes on night, heavy Overpass, the
diagram, evidence-first copy); claims PENDING.
Q: 1 "No palette ground anywhere": neutral near-black with grey steps, none of it the blue-tinged
night, no paper on any route; exactly the look 096 names under "Principles to refuse". 2 same
contrast failure. 3 possible token leak: "IS" monogram a dim dark ochre on near-black (this is the
brief's bronze, by design). 4 gold looks paler and yellower than P's (the brief's #EABF45). 5
estate bar fuses with the navigation into one dark mass. Table: gold area PASS; gold role PASS;
text contrast FAIL; surface discipline FAIL; hierarchy PASS; subject FAIL; ownable FAIL ("Neutral
black with gold is the generic look 096 refuses. Only the copy and the diagram remain
distinctive").
R: 1 same contrast failure. 2 "Palette roles reversed": hero and closing on paper; night carries
only nav, lane-line band and footer; 096's role rule reads night for navigation, hero, closing and
footer. 3 third ground as in P. 4 the four filled night diagram cards are the heaviest mass on the
first screen and compete with the headline. Table: gold area PASS (0.5/0.3, lowest); surface
discipline FAIL; hierarchy PASS (headline then diagram cards "which nearly tie with it"); subject
FAIL; ownable "PASS, weakly": "the rest reads as a generic light consultancy page apart from the
copy and the diagram".
COMPARISON: "Fewest hard failures: a tie. ... R has the least gold and the clearest gold role on
its first screens. But R adds a deviation from 096's palette roles that P does not have. P's
item-4 failure is the narrowest: one extra lighter ground on a few bands. Most serious single
defect: Q. Its whole surface system sits outside the palette ... a system-wide failure, not a
component fix."
Not checked: contrast-pair ratios and type sizes (no matrix in the bundle); exact hex; the site's
own focus ring (10 shows only the estate bar's first stop); several sheets not opened; real
devices.
Input note: full-page captures were downscaled by the 7,000px cap (About 842px wide), so fine
detail below the fold could not be read.

## Independent design critic, second pass: the author's claims against the numbers

Read after the blind pass.

P (author's C):
- "home at 390 is 2.4 percent" because of "hero gold button plus action bar": CONTRADICTED. The
  2.4 is real, the cause is wrong: no phone action bar is on the first screen; the gold is the
  estate-bar accent, the mark and the hero button.
- "the brand is visibly itself (night masthead, gold mark, lane line, gold action)": CONFIRMED.
- "paper still carries the reading": CONFIRMED.
- white step "helps method and about pages chapter": UNVERIFIABLE as a benefit; confirms the white
  section ground, i.e. the item 4 FAIL (096: no third ground).
- footer on the raised step so closing and footer do not merge: UNVERIFIABLE; in the image the
  footer barely differs from the closing band.
- "Night masthead to paper sections is a hard switch on inner pages": CONFIRMED.
- gold budget holds: CONFIRMED (1.0 to 2.4, under 5).
- "the only direction where the brand's own colours, the reading comfort and the gold budget all
  hold": CONTRADICTED on the gold budget (R also holds it, lower, with kit colours); the rest
  UNVERIFIABLE.
Q (author's A): ground and secondary not in the palette: confirms item 4 FAIL. The dim monogram is
intended bronze (deliberate, not a leak), but bronze is the paper surface's accent used on a dark
ground. Gold #EABF45 is not kit gold: confirms the finding. "Graphite nav gives token-level
separation": by the author's own figure 1.24 against the bar; the image supports "fused".
"Platinum underlined links": CONFIRMED. "maximum contrast", "70/20 rhythm": UNVERIFIABLE.
R (author's B): "the lowest gold (0.3 to 0.5 percent)": CONFIRMED. "the brand nearly vanishes
above the fold": CONFIRMED in substance. White step: same as P. "dark, solid blocks on paper":
CONFIRMED. "best reading surfaces": UNVERIFIABLE. No claim contradicted.

## Second model family, blind

A different model family, given the same bundle and no rationale.

### P

**First impression.** I’d guess a specialist engineering firm that takes responsibility for
delivery. The most persuasive detail is the fork from “The work” into “The evidence” and “The
operation.” On navy, the thin connectors and outlined boxes read like an engineer explaining a
handoff. The likeliest misread is an industrial systems integrator, especially where the dashed
gold stripe resembles a road marking.

**Homepage hierarchy.** At 1440, my eye goes to the headline, then the gold “Request an outcome”
button, then the diagram. At 390, it goes to the headline, the button, then the cream partner
badge. There is one obvious primary action at both widths. “Explore everything” is visibly
secondary. The phone tradeoff is that I see the partner credential before I see the company’s own
explanation of what “done” means.

**Accent and legibility.** Gold occupies 1.0% of the desktop home first screen and 2.4% on phone.
It earns its place on the request button and the logo. The repeated dashed stripe is its least
useful appearance. The diagram headings are clear, but the small blue-gray explanations inside the
boxes are recessive for text that carries the central argument. On the full homepage, the names
and roles beside the portraits also look muted. The photographs themselves do not interfere with
the text.

**Reading and rough edges.** The field note has a clear transition from the navy introduction to
“The measurement” on a pale surface. Farther down, the dark code samples are easy to locate,
though some syntax is hard to read. About uses the same transition well: the white video section
marks the end of the introduction, and the later section headings make the long page easy to scan.
On phone, the Privacy page retains the black network bar but drops the branded navigation row and
Menu visible on the article and About pages.

### Q

**First impression.** I’d guess a developer-tools company. The graphite canvas, bright headings
and charcoal panels suit “Memory your agent can cite” particularly well. Applied across the whole
site, they make the company look more like the vendor of that product. Developer SaaS is the
strongest mistaken identity.

**Homepage hierarchy.** At 1440, I see the headline, the pale partner badge, then the yellow
request button. At 390, the same three elements dominate, with the badge unusually prominent
against the near-black surround. “Request an outcome” is still the one obvious primary *action*.
The badge competes for attention even though it does not look like a second button.

**Accent and legibility.** Gold covers the same home first-screen area as P, 1.0% on desktop and
2.4% on phone. Against graphite it feels brighter. It makes “Send request” unmistakable on the
contact form, but farther down the homepage “Browse all demos” gets the same emphasis as the
business inquiry. White headings are crisp. The finer gray receipt text on Bob’s Big Brain and the
gray copy inside the homepage diagram take more effort. The team cards also put bright outlines
around both the card and the portrait, giving the frames more emphasis than the person’s role.

**Reading and rough edges.** The field note feels like technical documentation. Its title,
measurement and code samples occupy similar dark surfaces, so headings and whitespace do nearly
all the work of marking transitions. About’s black video player sits comfortably in the charcoal
section, but the later facts table and FAQ are harder to pick out on a fast scroll. On the phone
product page, the “Govern” row squeezes “Code decides what stays” into four short lines beside a
tiny receipt. The bright row label draws attention to how little room its explanation gets.

### R

**First impression.** I’d guess an enterprise technical advisory firm. The pale blue-gray field,
navy type and solid diagram boxes make the opening look like a project brief. That gives the
evidence a credible setting. The likeliest misread is a conventional enterprise consultancy, with
less visible indication that its people also build and operate the systems.

**Homepage hierarchy.** At 1440, I see the headline, the solid navy diagram, then the request
button. The diagram is the strongest explanation of the service in this version, but four dark
boxes outweigh one dark button. At 390, I see the headline, its explanatory paragraph, then the
filled request button. The partner badge recedes against the pale background. There is one
identifiable primary action at both widths, and it is more obvious on phone.

**Accent and legibility.** Gold occupies 0.5% of the desktop home first screen and 0.3% on phone.
It survives in the logo, active network link and dashed separator, while the main action uses the
same navy as the diagram. This is the one direction where the accent feels missing at a decision
point. The dark introductory copy is easy to read. The diagram’s small reversed text and the tiny
receipt strings on the product page are the exceptions.

**Reading and rough edges.** The field note reads like one continuous technical report. The dark
code blocks are easy to find again, although individual syntax colors remain faint. About’s pale
sections, left-hand headings and facts table suit reference reading. The opening of the phone
article is less resolved: the summary and “The measurement” share one surface, leaving a
conspicuously long blank interval as their main separator. On Explore, the phone search
placeholder cuts off near “AI lear…”.

### Ranking

| Rank | Direction | Decision | Single most valuable change |
|---|---|---|---|
| 1 | **P** | Best fit for an engineering *services* company. The navy opening makes the request clear, and the light proof and reading sections give buyers room to inspect the work. | Brighten the explanatory text inside the homepage diagram. It deserves to be read as readily as its labels. |
| 2 | **R** | Close to P. It gives the evidence the clearest desktop presence and has the calmest phone introduction. The service invitation is quieter. | Give “Request an outcome” the gold fill so it has a distinct role alongside the navy diagram. |
| 3 | **Q** | Coherent and technically serious, especially on the product page. Its product-company impression persists through the article, inquiry form and About page. | Give long-form prose a light reading surface while retaining the graphite opening and code blocks. |

I’m **moderately confident in P over R** and **more confident in putting Q third** for this brief.
P and R are close because they serve two genuine buyer needs particularly well: finding how to
engage the team, and inspecting how the team works. All three resolve the former wall of mustard.

**Shared defects.** On the 390-wide screens, the network strip visibly cuts through “Demos” at the
right edge. All three measurement files report zero viewport-overflow elements, but the 375-wide
focus walk flags that link at the viewport edge on all four tested routes and the contact textarea
off-screen. Each option also records the same 25 axe findings across 30 route/width combinations:
18 contrast findings in field-note code, four target-size findings on the estate page and three
keyboard-focus findings on economics tables. The phone checks count 33 targets under 24 px and 181
under 44 px. These results give no option an accessibility advantage.

**Beyond the screenshots.** I could see the open menu, focus outline and inline form errors. I
could not judge menu dismissal and focus return, error announcements, successful submission,
real-device scrolling or outdoor legibility. The hierarchy above is my visual reading. Whether
buyers notice the evidence, understand the offer and complete an inquiry needs observation with
buyers.

## The author's rationale (withheld until the blind reviews were back)

A. Took the brief literally; spent effort only where it is silent. Graphite nav exists because
obsidian against the estate bar is 1.08 (the fused black mass 096 predicted); graphite + steel
rule is the only token-level separation. Graphite on section-alt and footer gives the 70/20
rhythm. Platinum underlined links keep the palette pure; gold link hover is a deliberate stretch.
Bronze failed honestly (3:1 colour; the only accent slot is also text) so it was declared unused.
Strongest: maximum contrast, calm, gold crisp on near-black. Weakest: neutral black with gold is
exactly the zinc/luxury look 096 and 084 refuse; drops the brand's night blue, reads as a generic
dark-mode tech site; all-night long reading pages heavier going.

B. Kept nearly default; the kit already gives a credible editorial page. White section-alt step
makes long pages read as chaptered. Strongest: best reading surfaces, lowest gold (0.3-0.5%).
Weakest: the brand nearly vanishes above the fold (gold mark 30px in the nav; hero is a
navy-on-off-white consultancy page); the contrasting cards that would give it character did not
render (no element used the card region).

C. The kit as designed works. Two refinements: white step on section-alt; footer on the raised
night step so closing and footer do not merge. Strongest: the brand is visibly itself (night
masthead, gold mark, lane line, gold action) and paper still carries the reading. Weakest: hero
gold button plus action bar at phone width are why home@390 is 2.4%; night masthead to paper
sections is a hard switch on inner pages.

Author's choice: C, with B's white step kept.

### Facts from the designer's report (not withheld)
A derived: gold-hover #F3CF6B, gold-active #C9A036, boundary #767A82, divider #2B3038;
nav/section-alt/footer on graphite. Contrast: platinum on obsidian 17.18 / graphite 14.98; steel
9.44 / 8.23; gold 10.76 / 9.38; obsidian on gold 10.76; bronze on obsidian 3.50 / graphite 3.06;
boundary 4.35 / 3.80; obsidian vs estate bar #050506 1.08; graphite vs bar 1.24.
B: section-alt -> white step. C: footer -> raised night #17323F (paper 12.43, muted 6.15, link
6.97, gold 6.13 on it); section-alt -> white.
Measured (all three): axe 25 nodes (color-contrast 18 all field-note code block #6a737d on #24292e
3.04; target-size 4; scrollable-region 3); tap 33 / 181; overflow 42 (a.nav-cta at 320/375/768 -
REGRESSION from outlining); gold: A home 1.0/2.4, B 0.5/0.3, C 1.0/2.4.
Requests: card region unused; A needs decorative-only accent token; nav-cta overflow; code-block
theme contrast; form errors no icon; About film poster shows the old orange mark (asset); link
hover is colour only.

### Second pass (after --accent-decor and the card region), still WITHHELD until the blind pass is back
A. With a decorative token, bronze does what the brief meant: a dark, quiet warm note on the
monogram and underlines, while gold stays on actions and the lane line. Graphite cards give the
70/20 rhythm. Core problem unchanged: the neutral black-and-gold look that 084 and 096 retired;
the brand's night blue is absent.
B. The night chips changed B the most: hero diagram and team cards are dark solid blocks on paper;
gives the direction a signature it lacked and makes the team photographs belong. Now a deliberate
editorial system rather than a default light theme; strongest it has been; still the lowest gold.
C. Raised step on hero tiles keeps the hero's depth. Night team chips on paper echo the night
masthead and connect reading sections to the chrome, partly answering the "night chrome bolted on"
worry.
Author's choice: still C, with B now a closer second. If the blind review finds C's night-to-paper
switch on inner pages too abrupt, B with these chips is a credible fallback.
Facts: A adds accent-decor gold on night surface (lane line, nav underline), bronze #896500 in
section/section-alt (3.50 on obsidian, 3.06 on graphite), graphite cards; B card border = kit
night; C hero cards on #17323F, section cards border kit night. Measured all three: axe 25 (18
code-block contrast, 4 target-size, 3 scrollable-region), tap 33/181, overflow 0; gold A home
1.0/2.4, B 0.5/0.3, C 1.0/2.4.

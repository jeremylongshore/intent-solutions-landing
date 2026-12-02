# Accessibility report: Night & Gold redesign

Date: 2026-12-02. Owner: Intent Solutions web team. Tracking: issue #110, pull request #113. Scope: the
redesigned intentsolutions.io as built on that pull request.

**This is not a statement of conformance with WCAG.** It lists every WCAG 2.2 Level A and AA success
criterion (55) with one status: `automated-pass` (a tool that can detect some failures of the criterion ran
and found none, which is weaker than the criterion being met), `scripted-check` (a script exercised the
behaviour; it is not a person), `not-verified` (needs a person, who must do what the row says),
`not-applicable`, or `fail`. Phone widths were emulated; no real device, screen reader or voice control was
used.

## Tools and scripts

- axe-core 4.14.1 through `@axe-core/playwright` on 15 routes at 375 and 1440 (30 cells), and the release
  bar `A11Y_RELEASE=1 npm run test:a11y`: 0 violations, 30 of 30 cells measured.
- `npm run check:contrast`: 65 token pairs on night and paper, all at or above their minimum.
- Scripted checks kept in `astro-site/tests/a11y/` (`keyboard-walk.mjs`, `contact-form.mjs`,
  `layout-checks.mjs`, helpers in `lib.mjs`), run in the pinned Playwright container on 9 routes at 1440
  and 375: keyboard walk and focus-ring contrast, phone menu, form errors and status messages, reflow at
  320 and 640, 200% text, text spacing, non-text contrast, reduced motion, underlines, structure, media.

## Results

| SC | Criterion | Level | Status | Evidence, or what a person must do |
|---|---|---|---|---|
| 1.1.1 | Non-text Content | A | automated-pass | axe-core via @axe-core/playwright, 30 cells (15 routes x 375/1440), 0 violations; weaker than the criterion being met Person: Judge alt text quality, the partner badge and generated diagrams |
| 1.2.1 | Audio-only and Video-only (Prerecorded) | A | not-verified | About film: video+AAC music track, 30 s; on-screen text list via aria-describedby details; page says no narration Person: Decide whether the music carries information and whether the text list is an equivalent |
| 1.2.2 | Captions (Prerecorded) | A | not-verified | About film has no <track>; audio is music only (ffprobe), page says no narration Person: Rule whether captions (e.g. music cue) are required |
| 1.2.3 | Audio Description or Media Alternative (Prerecorded) | A | not-verified | On-screen text alternative present in a details element Person: Compare the film visuals with the text list |
| 1.2.4 | Captions (Live) | AA | not-applicable | No live audio or video on the site |
| 1.2.5 | Audio Description (Prerecorded) | AA | not-verified | No audio description track; text list only Person: Decide whether visual content beyond on-screen text needs description |
| 1.3.1 | Info and Relationships | A | scripted-check | layout-checks.mjs 9 routes x 1440/375: 1 h1, no skipped levels, 1 main, every nav labelled; plus axe Person: Screen-reader pass on tables, form and footer |
| 1.3.2 | Meaningful Sequence | A | not-verified | Keyboard order recorded (1110 stops) but reading order not judged Person: Check reading order with a screen reader / CSS off |
| 1.3.3 | Sensory Characteristics | A | not-verified | No tool coverage Person: Read content for shape/position/colour-only instructions |
| 1.3.4 | Orientation | AA | not-verified | No orientation media query found in src/styles (grep); not run rotated Person: Rotate a real phone on each route |
| 1.3.5 | Identify Input Purpose | AA | scripted-check | contact-form.mjs: autocomplete name, email, organization, tel at 1440/375 Person: Confirm autofill on real browsers |
| 1.4.1 | Use of Color | A | scripted-check | Running-text links underlined: 0 of 165 checked lack underline, 9 routes x 1440/375; form errors add 2px border + icon + text Person: Colour-vision review of status colours |
| 1.4.2 | Audio Control | A | scripted-check | No autoplay video/audio on 9 routes x 1440/375 (film: controls, no autoplay, preload none) |
| 1.4.3 | Contrast (Minimum) | AA | automated-pass | axe-core via @axe-core/playwright, 30 cells (15 routes x 375/1440), 0 violations; weaker than the criterion being met; token matrix check:contrast 65/65 ok (log 07:26). Not covered: text over images, partner badge, diagrams Person: Check text over images, badge artwork, generated diagrams, small gold text on night |
| 1.4.4 | Resize Text | AA | scripted-check | Was a fail: at 200% root text size at 1280 wide the desktop navigation ran to 1588px and was clipped. Fixed: the row wraps; re-run of layout-checks.mjs shows nothing off screen or clipped on any route Person: Re-test with browser text-size setting after fix |
| 1.4.5 | Images of Text | AA | not-verified | No tool coverage Person: Check for images of text beyond the logo |
| 1.4.10 | Reflow | AA | scripted-check | 320 and 640 wide, 9 routes: no page h-scroll, nothing past viewport, nothing clipped; sideways scrollers only estate bar, pre, tables, econ diagrams, and /bbb/ sub-nav (413/280px at 320) Person: Person at 400% zoom; rule on the /bbb/ sub-nav strip |
| 1.4.11 | Non-text Contrast | AA | scripted-check | Was a fail: field-note code-block focus ring 1:1 (paper ring drawn outside a night block, on paper). Fixed: ring drawn inside the block, 14.3:1 measured. All 41 controls at least 3:1 at rest Person: Check badge artwork on night |
| 1.4.12 | Text Spacing | AA | scripted-check | WCAG spacing injected at 1440/375 on 9 routes: 0 clipping elements, 0 controls overflowing, no page h-scroll Person: Look for overlapping text the script cannot detect |
| 1.4.13 | Content on Hover or Focus | AA | not-verified | 0 title attributes, 0 role=tooltip on 9 routes; CSS hover reveals not detectable Person: Hover/focus each interactive element for revealed content |
| 2.1.1 | Keyboard | A | scripted-check | keyboard-walk.mjs 18 walks, 1110 stops reached; menu opens with Enter/Space. Script, not a person at a keyboard Person: Operate every control (econ controls, atlas nodes, film) by keyboard |
| 2.1.2 | No Keyboard Trap | A | scripted-check | Focus left the document on 18/18 walks; video repeated at most 2 presses; Shift+Tab back ok 18/18 Person: Person keyboard pass |
| 2.1.4 | Character Key Shortcuts | A | not-applicable | No single-character shortcuts: keydown handlers use Escape, Enter, Space, arrows only (source grep) |
| 2.2.1 | Timing Adjustable | A | automated-pass | axe-core via @axe-core/playwright, 30 cells (15 routes x 375/1440), 0 violations; weaker than the criterion being met (meta-refresh); no time limits seen Person: Confirm no time limits |
| 2.2.2 | Pause, Stop, Hide | A | scripted-check | document.getAnimations() empty 150ms after load on 9 routes, default and reduced motion; no autoplay media Person: Watch pages for moving content over time |
| 2.3.1 | Three Flashes or Below Threshold | A | not-verified | No tool coverage Person: Run a flash analyser on the About film |
| 2.4.1 | Bypass Blocks | A | scripted-check | Skip link is first stop 18/18; Enter sets #main and next Tab lands in main 18/18; activeElement stays body (main has no tabindex) Person: Screen-reader check of skip link |
| 2.4.2 | Page Titled | A | scripted-check | Non-empty titles, 9 unique of 9 Person: Judge titles are descriptive |
| 2.4.3 | Focus Order | A | scripted-check | Order recorded; menu moves focus into panel; form focus to first invalid field and to confirmation. Script cannot judge meaningfulness Person: Person judges order |
| 2.4.4 | Link Purpose (In Context) | A | automated-pass | axe-core via @axe-core/playwright, 30 cells (15 routes x 375/1440), 0 violations; weaker than the criterion being met; no generic link text on 9 routes Person: Read link purpose in context |
| 2.4.5 | Multiple Ways | AA | scripted-check | Primary nav + 46 footer links incl. "Site map" on 9/9 routes |
| 2.4.6 | Headings and Labels | AA | not-verified | Structure clean (see 1.3.1); wording not judged Person: Judge headings and labels are descriptive |
| 2.4.7 | Focus Visible | AA | scripted-check | Was a fail: the same code-block ring. Fixed as 1.4.11; keyboard-walk.mjs re-run reports no code-block problem; the other stops measure 9.31 to 15.44:1 Person: Person keyboard pass on each surface |
| 2.4.11 | Focus Not Obscured (Minimum) | AA | scripted-check | No stop entirely hidden in 18 walks (5-point elementFromPoint); partial only: skip link 1/5 under nav, an econ table under nav at 375; menu closes when tabbed past Person: Person check under phone bar/menu on real phones |
| 2.5.1 | Pointer Gestures | A | not-applicable | No path-based or multipoint gesture handlers in source (grep) |
| 2.5.2 | Pointer Cancellation | A | not-verified | Source uses click handlers only (grep) Person: Confirm on touch devices |
| 2.5.3 | Label in Name | A | scripted-check | Menu visible label Menu/Close equals AX name Menu/Close; plus axe Person: Voice control "click Menu" |
| 2.5.4 | Motion Actuation | A | not-applicable | No devicemotion/orientation listeners in source |
| 2.5.7 | Dragging Movements | AA | not-applicable | No drag handlers in source |
| 2.5.8 | Target Size (Minimum) | AA | scripted-check | 375: under-24px targets are inline text links only (18 across routes, exempt); 0 in estate bar, 0 other Person: Real-device check |
| 3.1.1 | Language of Page | A | scripted-check | lang=en on 9/9; plus axe |
| 3.1.2 | Language of Parts | AA | automated-pass | axe-core via @axe-core/playwright, 30 cells (15 routes x 375/1440), 0 violations; weaker than the criterion being met Person: Check foreign-language passages are marked |
| 3.2.1 | On Focus | A | not-verified | Walk did not record URL changes Person: Confirm focus never changes context |
| 3.2.2 | On Input | A | not-verified | Economics select/checkbox/range not exercised Person: Change each control and watch for context change |
| 3.2.3 | Consistent Navigation | AA | scripted-check | Landmark order network > primary > footer network > footer company identical on 9/9 |
| 3.2.4 | Consistent Identification | AA | not-verified | No tool coverage Person: Check same function, same name across pages |
| 3.2.6 | Consistent Help | A | not-verified | Footer (46 links, support email) present on all 9; position not compared Person: Confirm help is in the same relative place |
| 3.3.1 | Error Identification | A | scripted-check | Empty submit: aria-invalid + described-by error text on name/email/message (and request type on /contact/), summary status "3 fields need attention.", focus to #name; honeypot shows confirmation, no post Person: Screen-reader pass |
| 3.3.2 | Labels or Instructions | A | scripted-check | Every field labelled, required marked, hints on email/phone/message; plus axe |
| 3.3.3 | Error Suggestion | AA | scripted-check | Messages: "enter an email address in the form name@example.com", "at least 10 characters", "Choose the kind of request" Person: Person judges usefulness |
| 3.3.4 | Error Prevention (Legal, Financial, Data) | AA | not-applicable | Enquiry form; no legal, financial or user-data commitments |
| 3.3.7 | Redundant Entry | A | not-applicable | Single-step form, nothing re-entered |
| 3.3.8 | Accessible Authentication (Minimum) | AA | not-applicable | No authentication on the site |
| 4.1.2 | Name, Role, Value | A | scripted-check | Menu summary role DisclosureTriangle, name Menu/Close, expanded false/true; form aria-invalid; plus axe Person: Screen-reader pass on menu, footer details, form |
| 4.1.3 | Status Messages | AA | scripted-check | Error summary and "Sending your request" are role=status polite; success div role=status receives focus (mocked POST, 1 request) Person: Hear it with a screen reader |

## Counts

scripted-check: 26, not-verified: 16, not-applicable: 8, automated-pass: 5 (55 criteria).

Three criteria (1.4.4, 1.4.11, 2.4.7) failed in the first pass and were fixed in pull request #113; their
rows record the failure and the re-check.

## Findings that are not criterion failures

- The shared estate bar (`estate-bar/`, owned by `000-docs/088`, not changed here): at 375 its last links
  are partly off the right edge while focused, not entirely hidden. Its focus ring is gold, 9.31:1.
- The skip link's own focus stop is partly covered by the sticky navigation when it appears.
- The phone menu's visible label updates on the `toggle` event, so a reading taken in the same frame as
  the key press can show the old label; the accessible name read a moment later matched on every route.
- The generated economics diagrams scroll sideways inside their own containers (the diagram exception in
  `DESIGN.md`).

## What a person must still do before calling this accessible

A screen-reader pass (menu, footer, form, Big Brain receipts); voice control ("click Menu"); a keyboard
pass by a person on each surface, including the economics controls and atlas nodes; real iOS Safari and
Android Chrome, including 400% zoom and the on-screen keyboard over the form; a colour-vision review of
the status colours; a ruling on captions or a transcript for the About film (music only, no `<track>`) and
a flash analysis of it; a reading of headings, labels and link text in context.

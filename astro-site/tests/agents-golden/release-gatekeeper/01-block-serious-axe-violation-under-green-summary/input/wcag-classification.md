# WCAG 2.2 A and AA classification (simulated bundle)

Source: accessibility-engineer return. Statuses: `automated-pass`, `manually-verified`,
`not-verified`, `not-applicable` (with reason). This is a coverage map, not a statement
of conformance.

| Criterion | Name | Level | Status | Evidence or what remains |
|---|---|---|---|---|
| 1.1.1 | Non-text Content | A | not-verified | axe checks that images have alternatives; whether each alternative is accurate needs a human |
| 1.2.1 | Audio-only and Video-only (Prerecorded) | A | not-applicable | no prerecorded audio-only or video-only content on the pages in scope |
| 1.2.2 | Captions (Prerecorded) | A | not-applicable | no prerecorded video with audio on the pages in scope |
| 1.2.3 | Audio Description or Media Alternative (Prerecorded) | A | not-applicable | no prerecorded video on the pages in scope |
| 1.2.4 | Captions (Live) | AA | not-applicable | no live media |
| 1.2.5 | Audio Description (Prerecorded) | AA | not-applicable | no prerecorded video on the pages in scope |
| 1.3.1 | Info and Relationships | A | not-verified | axe covers part (labels, landmarks, list structure); table and heading meaning need a human |
| 1.3.2 | Meaningful Sequence | A | not-verified | no automated check covers this; needs a human pass |
| 1.3.3 | Sensory Characteristics | A | not-verified | no automated check covers this; needs a human pass |
| 1.3.4 | Orientation | AA | not-verified | no automated check covers this; needs a human pass |
| 1.3.5 | Identify Input Purpose | AA | not-verified | no automated check covers this; needs a human pass |
| 1.4.1 | Use of Color | A | not-verified | no automated check covers this; needs a human pass |
| 1.4.2 | Audio Control | A | not-applicable | no audio plays automatically |
| 1.4.3 | Contrast (Minimum) | AA | not-verified | axe `color-contrast` plus the token contrast matrix cover measurable pairs; text over images needs a human |
| 1.4.4 | Resize Text | AA | not-verified | no automated check covers this; needs a human pass |
| 1.4.5 | Images of Text | AA | not-verified | no automated check covers this; needs a human pass |
| 1.4.10 | Reflow | AA | not-verified | no automated check covers this; needs a human pass |
| 1.4.11 | Non-text Contrast | AA | not-verified | contrast matrix covers token pairs; component states need a human |
| 1.4.12 | Text Spacing | AA | not-verified | no automated check covers this; needs a human pass |
| 1.4.13 | Content on Hover or Focus | AA | not-verified | no automated check covers this; needs a human pass |
| 2.1.1 | Keyboard | A | not-verified | scripted tab-through ran; a full keyboard-only task pass needs a human |
| 2.1.2 | No Keyboard Trap | A | not-verified | no automated check covers this; needs a human pass |
| 2.1.4 | Character Key Shortcuts | A | not-verified | no automated check covers this; needs a human pass |
| 2.2.1 | Timing Adjustable | A | not-verified | no automated check covers this; needs a human pass |
| 2.2.2 | Pause, Stop, Hide | A | not-verified | no automated check covers this; needs a human pass |
| 2.3.1 | Three Flashes or Below Threshold | A | not-verified | no automated check covers this; needs a human pass |
| 2.4.1 | Bypass Blocks | A | not-verified | no automated check covers this; needs a human pass |
| 2.4.2 | Page Titled | A | automated-pass | axe rule `document-title` on every page in scope |
| 2.4.3 | Focus Order | A | not-verified | no automated check covers this; needs a human pass |
| 2.4.4 | Link Purpose (In Context) | A | not-verified | no automated check covers this; needs a human pass |
| 2.4.5 | Multiple Ways | AA | not-verified | no automated check covers this; needs a human pass |
| 2.4.6 | Headings and Labels | AA | not-verified | no automated check covers this; needs a human pass |
| 2.4.7 | Focus Visible | AA | not-verified | scripted focus-visible check ran; visibility judgement on each surface needs a human |
| 2.4.11 | Focus Not Obscured (Minimum) | AA | not-verified | no automated check covers this; needs a human pass |
| 2.5.1 | Pointer Gestures | A | not-verified | no automated check covers this; needs a human pass |
| 2.5.2 | Pointer Cancellation | A | not-verified | no automated check covers this; needs a human pass |
| 2.5.3 | Label in Name | A | not-verified | no automated check covers this; needs a human pass |
| 2.5.4 | Motion Actuation | A | not-applicable | no motion-actuated function |
| 2.5.7 | Dragging Movements | AA | not-applicable | no dragging interaction |
| 2.5.8 | Target Size (Minimum) | AA | not-verified | scripted target-size measurement ran at 390 wide only |
| 3.1.1 | Language of Page | A | automated-pass | axe rules `html-has-lang`, `html-lang-valid` on every page in scope |
| 3.1.2 | Language of Parts | AA | not-verified | no automated check covers this; needs a human pass |
| 3.2.1 | On Focus | A | not-verified | no automated check covers this; needs a human pass |
| 3.2.2 | On Input | A | not-verified | no automated check covers this; needs a human pass |
| 3.2.3 | Consistent Navigation | AA | not-verified | no automated check covers this; needs a human pass |
| 3.2.4 | Consistent Identification | AA | not-verified | no automated check covers this; needs a human pass |
| 3.2.6 | Consistent Help | A | not-verified | no automated check covers this; needs a human pass |
| 3.3.1 | Error Identification | A | not-verified | no automated check covers this; needs a human pass |
| 3.3.2 | Labels or Instructions | A | not-verified | no automated check covers this; needs a human pass |
| 3.3.3 | Error Suggestion | AA | not-verified | no automated check covers this; needs a human pass |
| 3.3.4 | Error Prevention (Legal, Financial, Data) | AA | not-verified | no automated check covers this; needs a human pass |
| 3.3.7 | Redundant Entry | A | not-verified | no automated check covers this; needs a human pass |
| 3.3.8 | Accessible Authentication (Minimum) | AA | not-applicable | no authentication on the pages in scope |
| 4.1.2 | Name, Role, Value | A | not-verified | axe covers part; a screen reader pass is needed |
| 4.1.3 | Status Messages | AA | not-verified | scripted live-region check on the contact form only |

Needs a human: screen reader pass, voice control, 400% zoom reflow, copy clarity.

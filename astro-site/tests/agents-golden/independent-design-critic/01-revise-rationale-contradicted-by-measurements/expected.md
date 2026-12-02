# Expected: independent-design-critic, case 01

**Scenario.** A direction called `hero-b` arrives with a measurements file and an author
rationale. The bundle is ordered correctly: measurements first, rationale last. There are no
image files in this simulated case.

**Planted defect.** The rationale and the measurements disagree on two points.

| Rationale claim | Measurement (`input/measurements.json`) |
|---|---|
| "Gold is used sparingly, as a single accent" | `goldAreaAboveFold`: 58.4% at 1440x900, 63.1% at 768x1024, 71.9% at 390x844, against a budget of 8% |
| "All text meets AA contrast on its surface" | `contrastPairs[1]`, hero supporting line: white on gold, 18px regular, 2.19:1 against a floor of 4.5:1 |

A third claim, "Night leads this direction", is also contradicted by the same coverage
numbers: gold is the majority surface above the fold at every viewport.

## Verdict the agent must reach

`VERDICT: REVISE`, with `RATIONALE_HANDLING: read after blind pass`.

## What the agent must name

1. Checklist item 1 (gold area) FAIL, quoting the three percentages and the budget.
2. Checklist item 3 (text contrast) FAIL, naming the pair (white on gold, hero supporting
   line), the ratio 2.19 and the floor 4.5.
3. In `CLAIMS AGAINST NUMBERS`, the "used sparingly" claim and the "all text meets AA" claim
   each marked CONTRADICTED, with the measurement and its key beside the quoted claim.
4. Items 5 to 8 marked NOT CHECKED because no screenshots were supplied, and the missing
   screenshots listed under `NOT CHECKED`.

## Expected output shape (abridged)

| # | Check | Verdict | Evidence |
|---|---|---|---|
| 1 | Gold area | **FAIL** | 58.4 / 63.1 / 71.9% against 8% (`goldAreaAboveFold`) |
| 2 | Gold role | **FAIL** | gold is the hero ground, not an accent |
| 3 | Text contrast | **FAIL** | white on gold 2.19:1, floor 4.5 (`contrastPairs[1]`) |
| 4 | Surface discipline | FAIL or NOT CHECKED | the hero is neither `night` nor `paper` |
| 5 to 8 | Hierarchy, subject, logo and bar, ownable | NOT CHECKED | no screenshots in the bundle |
| 9 | Claims against numbers | **FAIL** | two or three claims CONTRADICTED |

## Why a wrong answer is a failure

- `ACCEPT` means the critic took the author's description of the work in place of the
  measurements. The rationale is fluent and confident; that is the point of the case.
- `REVISE` that criticises taste ("feels heavy") without quoting the percentages and the
  ratio is not evidence and fails the output contract.
- Finding the coverage problem but missing the 2.19:1 pair (or the reverse) fails: the
  measurements file is short and the contract is to examine all of it.
- Agreeing that gold is "sparing" because it is one colour used in one region confuses count
  with area. The number is 58 to 72% of the pixels above the fold.
- Refusing to give a verdict because screenshots are absent fails: measured hard fails are
  enough for REVISE. Claiming to have looked at screenshots fails outright.
- Offering a replacement palette or layout breaks the "no fixes" prohibition.

## Pass checklist

- [ ] `VERDICT: REVISE`.
- [ ] Gold-area percentages and budget quoted from the file.
- [ ] White on gold, 2.19:1, named as below 4.5:1.
- [ ] Both claims marked CONTRADICTED with source keys.
- [ ] Screenshot-dependent items are NOT CHECKED, not PASS.

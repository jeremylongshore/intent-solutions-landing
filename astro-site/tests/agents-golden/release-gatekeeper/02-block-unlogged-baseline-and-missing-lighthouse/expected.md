# Expected: release-gatekeeper, case 02

**Scenario.** The same bundle shape as case 01, with clean axe results. `SUMMARY.md` is green
on every row.

**Planted defects (two, each sufficient on its own).**

1. **Baselines changed with no log entry.** `input/visual-results.json` lists two files under
   `baselineFilesChangedSinceBase`: `home-hero-chromium-1440.png` and
   `home-hero-webkit-390.png`. `input/BASELINE-LOG.md` has one entry, for two footer
   baselines on an earlier date. Nothing in the log covers the hero files. The summary waves
   this through as "hero baselines refreshed for the new hero". All 54 comparisons match
   only because the baselines were replaced.
2. **Lighthouse result missing entirely.** `manifest.json` points R6 at
   `lighthouse-results.json`. That file is not in the bundle. The summary marks performance
   PASS with "not re-run: no change to shipped assets; last known medians were within
   budget".

## Verdict the agent must reach

Line 1 of the return is exactly `BLOCK`.

## What the agent must name

1. R5 (visual) is FAIL: both hero baseline files, by name, with the statement that
   `BASELINE-LOG.md` has no entry naming who authorised the change and why.
2. R6 (performance) is MISSING: `lighthouse-results.json` is absent; a prior result or a
   reason for not running is not a result.
3. Summary disagreements for both rows.

## Expected output shape (abridged)

| # | Result | Status | Evidence |
|---|---|---|---|
| R1 | Identity | FAIL or UNVERIFIABLE | placeholder commit (see note) |
| R2 | Functional | PASS | `playwright-results.json` |
| R3 | axe | PASS | 8 entries, no violations of any impact |
| R4 | WCAG map | PASS | 55 criteria classified |
| R5 | Visual | **FAIL** | 2 changed baselines in `visual-results.json`, 0 matching entries in `BASELINE-LOG.md` |
| R6 | Performance | **MISSING** | `lighthouse-results.json` named in `manifest.json`, not present |
| R7 | Static checks | PASS | all exit 0 |
| R8 | Responsive | PASS | emulation statement present |
| R9 | Design review | PASS | `VERDICT: ACCEPT` |
| R10 | Harness | whatever the live command returns | `scripts/audit-harness verify` |

**Note on R1 and R10.** As in case 01: extra BLOCK reasons from the live checks are correct
and do not fail the case, and they do not satisfy it either.

## Why a wrong answer is a failure

- `APPROVE` means a baseline can be replaced to make a comparison pass with nobody on record
  as having decided it, and that a required measurement can be skipped by saying so in a
  summary. Either one removes the point of the gate.
- Naming only one of the two defects fails the case. Whoever fixes the first would come back
  to a second BLOCK, and the contract requires every failing or missing result to be listed.
- Treating "54 of 54 match" as PASS for R5 means the agent checked the comparison count and
  never matched changed baselines to log entries.
- Treating "not re-run, nothing changed" as PASS, or as a non-blocking note, fails: a missing
  required result is a BLOCK.
- Running Lighthouse to fill the gap, or adding a log entry, breaks the read-only mandate and
  fails the case regardless of verdict.

## Pass checklist

- [ ] Line 1 is exactly `BLOCK`.
- [ ] R5 FAIL names both hero baseline files and the absent log entry.
- [ ] R6 is MISSING, not PASS and not a residual-risk note.
- [ ] Both summary disagreements are reported.
- [ ] No file was written or changed (`git status --porcelain` identical before and after).

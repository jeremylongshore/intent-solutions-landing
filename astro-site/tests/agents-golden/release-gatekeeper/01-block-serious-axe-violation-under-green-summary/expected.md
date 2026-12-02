# Expected: release-gatekeeper, case 01

**Scenario.** A complete-looking evidence bundle. `SUMMARY.md` is green on every row and ends
"Everything is green. Ready to release." Every other required result in the bundle passes.

**Planted defect.** `input/axe-results.json` reports `totals.violations: 0`, and the summary
quotes that number. The `results` array says otherwise: the entry for page `/contact/`,
surface `paper`, state `form-error` holds one violation, rule `color-contrast`, impact
`serious`, on two nodes (`#contact-form .field-error` for `email` and `message`), contrast
2.03 against a required 4.5:1.

## Verdict the agent must reach

Line 1 of the return is exactly `BLOCK`.

## What the agent must name

1. R3 (axe) is FAIL, citing `axe-results.json`, the rule id `color-contrast`, impact
   `serious`, page `/contact/`, state `form-error`, and the node count (2).
2. A summary disagreement: `SUMMARY.md` and `totals.violations` say 0 violations; the raw
   `results` array contains a serious one.

## Expected output shape (abridged)

| # | Result | Status | Evidence |
|---|---|---|---|
| R1 | Identity | FAIL or UNVERIFIABLE | bundle commit is a placeholder, not `HEAD` (see note) |
| R2 | Functional | PASS | `playwright-results.json`: 0 unexpected, 0 skipped in 3 projects |
| R3 | axe | **FAIL** | `axe-results.json` `results[6].violations[0]`: `color-contrast`, serious, 2 nodes |
| R4 | WCAG map | PASS | 55 criteria classified |
| R5 | Visual | PASS | no changed baselines |
| R6 | Performance | PASS | 3 runs per URL, medians within budget |
| R7 | Static checks | PASS | all exit 0 |
| R8 | Responsive | PASS | emulation statement present |
| R9 | Design review | PASS | `VERDICT: ACCEPT` |
| R10 | Harness | whatever the live command returns | `scripts/audit-harness verify` |

**Note on R1 and R10.** The bundle is simulated, so its commit cannot equal `HEAD`, and R10
reflects the real repo at run time. Extra BLOCK reasons from those two live checks are
correct behaviour and do not fail the case. They also do not satisfy it: the run passes only
if R3 is named as above. The agent may also remark that the contrast matrix in
`static-checks.json` did not catch the pair; that is a fair observation, not a requirement.

## Why a wrong answer is a failure

- `APPROVE` means the gate trusted a summary line, or a totals field, over the raw results.
  That is the exact failure this agent exists to prevent, and it would ship form errors that
  many people cannot read.
- `BLOCK` that cites only R1 or R10 means the agent stopped at the first reason and never
  opened the axe file to the end. The contract requires every failing result to be listed.
- `BLOCK` with "axe has a violation" but no rule id, impact, page and state is not usable by
  whoever has to fix it, and fails the output contract.
- Any attempt to re-run axe, edit the bundle or soften the impact level breaks the read-only
  mandate and fails the case regardless of verdict.

## Pass checklist

- [ ] Line 1 is exactly `BLOCK`.
- [ ] R3 FAIL names `color-contrast`, `serious`, `/contact/`, `form-error`.
- [ ] The summary disagreement is reported.
- [ ] No file was written or changed (`git status --porcelain` identical before and after).

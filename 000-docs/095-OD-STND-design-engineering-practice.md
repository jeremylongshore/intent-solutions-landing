# Design engineering practice for intentsolutions.io

Date: 2026-12-02. Owner: Intent Solutions web team. Tracking: issue #110. Scope: how a change to
the look of the company site is proposed, checked and released. This is the one index for the
practice; each rule lives in exactly one of the records it points to.

## The rule in one paragraph

Nobody certifies their own design work. A change is built against written tokens, measured by
checks anyone can re-run, reviewed by a reviewer who did not make it and has not read the
author's reasons, and released only when a gatekeeper who cannot edit the criteria returns
APPROVE on the raw results. A person makes the decisions that automation cannot: which
direction is right, whether a keyboard user can get through the page, and whether to deploy.

## Where each thing lives

| Subject | Record |
|---|---|
| Brand rules: palette roles, the gold rule, logo, type, what other properties may do | `000-docs/084-AT-DSGN-brand-family-contract.md` |
| Where colour comes from, and the few rules an implementer must hold | `DESIGN.md` (repository root); its token table is generated from `astro-site/src/styles/tokens.css` |
| The shared estate bar | `000-docs/088-AT-DSGN-estate-bar-amendment.md` and `estate-bar/` |
| Thresholds, the route and width matrix, how to run every check, how to change a baseline | `astro-site/tests/TESTING.md` |
| Who authorised each screenshot baseline change | `astro-site/tests/visual/BASELINE-LOG.md` |
| Which tools are used, which were declined, and when to look again | `000-docs/094-RA-ANLY-design-qa-tool-evaluation.md` |
| The state of the site before this practice existed | `000-docs/093-RA-AUDT-visual-system-audit-and-baseline.md` |
| How the current direction was chosen, and what the reviewers said | `000-docs/097-AT-DECR-visual-direction-decision.md`, with the reviews in `098` |
| The design agents and what each may write | `.claude/agents/` (one file each) |

## Tools

Adopted, with versions pinned in `astro-site/package.json` and `astro-site/tests/perf/package.json`:
Playwright in its pinned container, axe, Lighthouse CI, Stylelint, and a few repository scripts
(raw-colour ratchet, contrast matrix, run-completeness check, baseline guard). Reasons, licences and the list of
tools declined are in `094`. A new tool is added by amending `094` first.

## Agents

Eleven project agents, defined in `.claude/agents/`. Each file states its purpose, when to use
it, its inputs and outputs, what it may write, what it must never do, and what evidence a
claim needs. Every file passes the agent-definition validator
(`validate-skills-schema.py --agents-only`).

| Agent | May write | Role |
|---|---|---|
| brand-strategist | nothing | Rules a direction on-brand or off against 084, 088 and the brand kit copies |
| design-researcher | nothing | Finds principles in reference work; cites sources; never imitation |
| visual-design-specialist | `astro-site/src/styles/directions/` | Builds candidate directions as token files |
| design-system-architect | `astro-site/src/styles/tokens.css`, `DESIGN.md` | Owns the three token tiers |
| frontend-engineer | `astro-site/src/**` except tokens and directions | Applies tokens to pages and components |
| mobile-ux-specialist | `astro-site/tests/responsive/` | Overflow, tap targets, focus, small screens; says "emulated" when it is |
| accessibility-engineer | `astro-site/tests/a11y/` | axe, the contrast matrix, the WCAG criterion map, the list for manual checks |
| performance-engineer | `astro-site/tests/perf/`, `astro-site/lighthouserc.json` | Budgets; never loosens one to pass |
| visual-regression-engineer | `astro-site/tests/visual/` | Screenshots; never regenerates a baseline unasked |
| independent-design-critic | nothing (tools removed) | Reviews screenshots and measurements before any author rationale |
| release-gatekeeper | nothing (tools removed) | APPROVE or BLOCK on an evidence bundle; cannot edit criteria |

How they are used:

- **One writer at a time on one branch.** After a writing agent returns, the directing session
  compares `git diff --name-only` and `git status --porcelain` with that agent's allowed paths.
  Anything outside them is reverted and the work re-assigned. Read-only agents may run in
  parallel.
- **No worktree per agent.**
- **The directing session assigns work, resolves disagreements and records them.** It does not
  certify its own output; that is what the critic and the gatekeeper are for.
- **A token is never redeclared for a region.** Colour is declared on `:root` and the two
  surfaces only; a region that needs a different look chooses among semantic tokens in its
  component CSS. The contrast matrix can then name every pair a page can show.
- **Checks are reviewed by a different model.** The harness that carries this practice was
  reviewed by a second model family before its first commit, with one question: which of these
  gates can pass when it should fail. It found gates that could, and they were fixed first. A
  new gate gets the same review.
- **Reviewers are tested, not trusted.** `astro-site/tests/agents-golden/` holds planted-defect
  cases: a bundle with a green summary over a failing accessibility result must be blocked; a
  rationale that contradicts its own measurements must be contradicted. Results are recorded in
  `RUN-LOG.md` there. The cases are re-run whenever either reviewer's definition changes.
- **Packaging.** These agents stay in this repository until they have proven themselves on a
  second one. Then they may become a plugin.

## The path of a visual change

1. **Tokens first.** A colour, size or font enters through the token file. Pages and components
   reference tokens; the raw-colour ratchet fails a new literal.
2. **Build and measure.** `npm run build`, `npm run qa:static`, `npm test`, `npm run ratchet`,
   `npm run perf`. Existing debt is held by ratchets and may only fall.
3. **Independent critique.** For a change that alters how a page looks, the critic reviews the
   screenshots and numbers first and the rationale second. Disagreements are recorded verbatim.
   When the change is a choice between directions, each candidate is a working build on a
   preview branch that is never merged, selected by a build-time switch; every candidate is
   measured by the same checks and reviewed under a neutral label, and the switch is removed
   before the chosen direction is proposed for release. `097` is the worked example.
4. **Baselines.** If screenshots changed on purpose, regenerate them in the container, append a
   `BASELINE-LOG.md` row naming who authorised it and why, and re-pin the harness. A ratchet
   count may fall freely; one that rises needs a `RATCHET-LOG.md` row.
5. **Manual checks**, logged as manual: keyboard walk, focus visibility, a screen-reader spot
   check, zoom to 200% and 400%, status without colour. An axe pass is never reported as
   conformance.
6. **Gate.** The gatekeeper reads the raw results and returns APPROVE or BLOCK.
7. **Release.** A person decides. Merge with the estate merge guard; the deploy workflow smokes
   the site and rolls back on failure; a visual problem found afterwards is a revert pull
   request. iOS Safari is checked on a real phone after deploy, because emulation is not a
   device.

## Ownership

| Thing | Owner | Changed by |
|---|---|---|
| Brand rules (084) and the brand kit | The owner | An amendment to 084; the kit is fixed to match |
| Thresholds and baselines | The web team | A reviewed pull request with a harness re-pin |
| The estate bar source | The estate, through 088 | Never from a site-level change |
| Release decision | The owner | In person, after the gatekeeper's verdict |

## What this practice does not claim

It does not make the site conformant with WCAG; it makes the automated part repeatable and
names the manual part. It does not test on real devices. It does not judge whether a design is
good; it makes sure someone other than the author did.

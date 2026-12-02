# Design QA tool evaluation

Date: 2026-12-02. Owner: Intent Solutions web team. Tracking: issue #110. Scope: the tools that
check how intentsolutions.io looks, reads and performs. Companion records: the visual-system
audit (`093`), the testing standard (`astro-site/tests/TESTING.md`) and the design engineering
practice (`095`).

> **Status:** a dated evaluation. Licences, versions and maintenance signals were checked live
> on 2026-12-02 against the npm registry, the GitHub API, the Microsoft container registry and
> the GitHub advisory database. They are a snapshot; re-check before relying on any of them.

## Decision in one minute

The site already had a browser test runner that nothing ran. The smallest toolchain that covers
journeys, accessibility, layout, screenshots, performance and CSS validity is that runner plus
four additions. Everything else on the list duplicates one of them or solves a problem this
repository does not have.

| Adopted | Pinned version | Job |
|---|---|---|
| `@playwright/test` | 1.65.1 | Journeys, console errors, overflow, tap targets, focus, screenshots, in Chromium, Firefox and WebKit |
| `mcr.microsoft.com/playwright` image | `v1.65.1-noble` | One fixed renderer and font stack for screenshots, locally and in CI |
| `@axe-core/playwright` | 4.14.1 | Automated WCAG rules inside the same runner |
| `@lhci/cli` | 0.16.1 (bundles Lighthouse 13.6.0) | Performance and best-practice budgets, three-run median |
| `stylelint` + `stylelint-config-recommended` + `stylelint-config-html` + `postcss-html` | 18.1.0, 19.1.0, 2.0.0, 2.0.1 | CSS validity in stylesheets and Astro `<style>` blocks |
| `pngjs` | 7.0.0 | Decodes two screenshots so strict mode can compare every pixel; Playwright's own comparison skips antialiased ones |
| Small repository scripts | n/a | Raw-colour ratchet, contrast matrix, run-completeness check, baseline guard |

Three choices differ from the plan this work started from, each for a reason found during the
evaluation:

1. **Playwright 1.65.1, not the 1.56 line already in the lockfile.** 1.56.1 was 13 months old
   and nine minor versions behind, with Chromium 141 against 159. The first screenshot baseline
   is the cheapest moment to move: every later browser upgrade regenerates all baselines. 1.65.1
   (2026-11-13) was chosen over 1.65.2 (2026-12-01) because a one-day-old release has had no
   time for a bad publish to be noticed.
2. **`stylelint-config-recommended`, not `-standard`.** The gate is for CSS that is wrong, not
   CSS that is unfashionable. The standard set reported 318 findings on today's source, 300 of
   them notation and naming preferences; the recommended set reports 10, all real (duplicate
   properties and selectors, a shorthand that overrides a longhand, a deprecated property).
3. **Lighthouse CI in its own package (`astro-site/tests/perf/`).** It brings 341 packages. The
   production deploy runs `npm ci` on the server, so a devDependency there is installed on the
   production host. Isolating it keeps that out; the gate installs it with
   `npm ci --prefix tests/perf`.

Adding the tools introduced no new advisories: `npm audit` reported 27 on the lockfile before
and 21 after (the Playwright upgrade and the removal of two unused packages took six away).
The 21 that remain pre-date this work and are tracked separately.

## Evaluation

Licence is the SPDX identifier from the package or repository. "Maintenance" is the state on
2026-12-02.

| Tool | Purpose | Licence | Version (date) | Maintenance | Security notes | Install and resources | CI fit | Overlap | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| `@playwright/test` | Browser test runner with screenshot assertions | Apache-2.0 | 1.65.2 (2026-12-01); 1.65.1 (2026-11-13) | Microsoft; commits daily; not archived | One advisory, fixed in 1.55.1; no install script; npm provenance present | 3 packages; browsers come from the container image | Headless on `ubuntu-24.04` | pa11y-ci and BackstopJS (page driving) | **Adopt** (already present) |
| Playwright container image | Browsers and system libraries, prebuilt | Apache-2.0 | `v1.65.1-noble` | Published per release | Run as a non-root user; done in `scripts/qa-container.sh` | About 1 GB compressed | Works as `docker run` on hosted runners; tag must equal the npm version | `playwright install --with-deps` | **Adopt** |
| `@axe-core/playwright` | axe rules inside a Playwright page | MPL-2.0 | 4.14.1 (2026-11-24) | Deque; active | No advisories; provenance present | 2 packages | Inside existing tests | pa11y, Lighthouse accessibility category | **Adopt** |
| `axe-core` | Accessibility rules engine | MPL-2.0 | 4.14.1 (2026-11-16) | Deque; active | No advisories; no dependencies | 3.4 MB | Any browser context | Bundled by Lighthouse and pa11y | Adopted through the wrapper |
| `@lhci/cli` | Repeated Lighthouse runs with asserted budgets | Apache-2.0 | 0.16.1 (2026-11-11) | Dormant for 15 months, then about 60 commits and two releases in October and November 2026, nearly all by one maintainer | No advisories; 0.16 fixed a prototype-pollution bug and token comparison | 341 packages; needs an installed Chrome | `lhci autorun`; no service needed for assertions | axe (accessibility category) | **Adopt**, isolated; revisit if it goes dormant again |
| `stylelint` | CSS linter | MIT | 18.1.0 (2026-11-20) | Stylelint organisation; active | Clean | 41 packages with its configs | Node only | Design-skill detectors | **Adopt** |
| `stylelint-config-html` + `postcss-html` | Parse `<style>` blocks in Astro files | MIT | 2.0.0, 2.0.1 | One primary maintainer; active | Clean | 3 dependencies | Node only | `stylelint-config-astro`, which still needs `postcss-html` 1.x | **Adopt** |
| `pngjs` | PNG decoder | MIT | 7.0.0 (2023-02) | Stable; no dependencies | None | 1 package | Node only | none | **Adopt**, for the strict zero-pixel comparison only |
| `pixelmatch` | Pixel diff | ISC | 8.0.0 (2026-10-06) | Mapbox; active | None | 1 dependency | Node only | Playwright vendors its own copy | **Not a dependency**: it is already inside `toHaveScreenshot`, and pinning the npm package would not change what Playwright runs. It leaves out pixels it classes as antialiasing even at threshold 0, which is why a refactor's zero-pixel proof decodes the images itself |
| `pa11y`, `pa11y-ci` | Accessibility CLI over a URL list | LGPL-3.0-only | 10.0.0, 5.0.0 | Volunteers; active | Brings its own Puppeteer with an install script | 100 packages and a second browser | Headless | axe in Playwright; Lighthouse | **Not now.** A second engine over the same pages. Revisit if axe misses a class of defect that matters here |
| `backstopjs` | Screenshot regression with an HTML report | MIT | 6.3.25 (2024-09-07) | README asks for a new owner; one commit since the release | `npm audit`: 11 high through its pinned Puppeteer | 228 packages; installs Puppeteer and Playwright | Headless | Playwright screenshots | **No.** Unmaintained and duplicative |
| `storybook` | Component workshop | MIT | 11.0.0 (2026-12-01) | Active | Four advisories on older lines | Core 78 packages plus a framework package; no official Astro framework | Static build | Astro's own pages | **Not now.** Thirteen page-scoped components and no shared library. Revisit when a shared component package exists |
| `style-dictionary` | Transform token files to CSS and other formats | Apache-2.0 | 5.8.0 (2026-11-03) | Active | 4 moderate via bundled glob | 106 packages | Node only | CSS custom properties | **Not now.** One consumer, and it reads CSS. Revisit when a second property needs the tokens in a non-CSS format |
| Design Tokens Community Group format | Token interchange format | W3C community terms | 2025.10, a Final Community Group Report | Stable, but not a W3C standard; Style Dictionary says its support is incomplete | n/a | n/a | n/a | Style Dictionary's own format | **Not now**, with Style Dictionary |
| Penpot | Open-source design tool | MPL-2.0 | 2.19.5 (2026-11-24) | Kaleidos; active | Not reviewed beyond the next row | Eight services in the official compose file | Not a CI tool | Token export | **Not now.** A self-hosted service with no designers to use it. Revisit when a designer joins |
| Penpot MCP | Agent access to Penpot files | MPL-2.0 | npm `latest` 2.15.4; `next` 2.19.1 | Official; an older repository is archived | A high-severity remote-code-execution advisory before 2.15.0 | Local server plus an open Penpot plugin | Not a CI tool | none | **Not now**, with Penpot |
| Playwright MCP | Browser control for agents | Apache-2.0 | 0.0.86 (2026-11-18) | Microsoft; active | Its allow-lists are documented as not a security boundary | Pins an alpha Playwright with its own browser builds | Interactive, not a gate | Chrome DevTools MCP | **Not now.** Agents run the repository's scripts and read the screenshots, which anyone can re-run and review. Its own README now points coding agents to a CLI instead |
| Chrome DevTools MCP | Agent access to DevTools traces | Apache-2.0 | 1.14.0 (2026-11-24) | Google; active | Usage statistics and field-data lookups are on by default | Needs current Chrome | Interactive, not a gate | Lighthouse | **Not now.** Revisit for a performance regression Lighthouse cannot explain, with statistics switched off |
| Impeccable | Design critique skill and detector | Apache-2.0 | skill 4.13.0 (2026-12-01) | One owner; active | Ships hooks, downloads a binary, telemetry defaults to on | Per-platform binary, 16 MB | `npx impeccable detect` has machine output | Hallmark, ui-ux-pro-max | **Use as a skill, pinned, no hooks.** See below |
| Hallmark | Design skill with a slop linter | MIT | no releases; pinned by commit | One owner | Optional edit-time hook, not installed | Node | Static linter runs in Node | Impeccable | **Use** (already installed, pinned, no hook) |
| ui-ux-pro-max | Design guidance data for agents | MIT | 2.15.0 | Active | No hooks found | Python scripts and CSV data | Not a CI tool | Impeccable, Hallmark | **Use** (already installed) |

## Design skills and their provenance

The three design skills are advisory inputs to the design agents, not gates. A skill is trusted
to the extent its source and version are recorded.

| Skill | Installed | Provenance record | Gap |
|---|---|---|---|
| Hallmark | `~/.claude/skills/hallmark` | `PROVENANCE.txt`: source, commit `7ec86822`, plain copy, no hook | Upstream is 52 commits ahead. The local `SKILL.md` no longer hashes to the pinned commit, so it has been edited locally without a note |
| ui-ux-pro-max | `~/.claude/skills/ui-ux-pro-max` (symlink into `~/.agents/skills/`) | A lock file with the source and a folder hash, no commit | No commit recorded; a symlink, which the brand kit's own rule advises against |
| frontend-design | `~/.claude/skills/frontend-design` | A licence file only | No source or commit recorded |
| Impeccable | Codex only (`~/.codex/skills/impeccable`), 4.3.1, engine 0.1.5 | None | Nine minor versions behind; no provenance file. Its downloaded engine binary does match the upstream checksum for 0.1.5 |

These are workstation state, not repository state, so they are not fixed in this repository.
They are recorded here and tracked as a follow-up: give each skill a provenance file in the
Hallmark pattern (source, commit, install method, no hooks) and reconcile the Hallmark edit.

## Evaluated and not integrated

**agent-governance-plane.** It governs agent tool calls through chat approvals. A design gate
is a CI check on a pull request; there is nothing in the plane to attach it to. No integration.

**Audit harness detectors.** The vendored audit harness pins files and scans diffs. It has no
visual-regression or Lighthouse detector, which is why those gates are repository scripts here.
Adding them upstream is a bead in the harness repository, not work done here.

## What surprised

- GitHub's `ubuntu-latest` now means Ubuntu 26.04, which Playwright did not support before
  1.61. The pre-deploy gate already pins `ubuntu-24.04`; the container makes the question moot
  for browser checks.
- Stylelint 18, Lighthouse CI 0.16 and the current axe wrapper all require Node 22. The gate
  runs Node 22. A workflow still on Node 20 could not run them.
- The DTCG token format is stable and still not a W3C standard.
- pa11y is LGPL-3.0-only, the one licence on the list that reaches beyond the file.

## Not verified

- Whether a self-hosted fallback runner for the gate (`GATE_RUNS_ON`) has Docker. If it does
  not, the browser checks fail closed there.
- Penpot's memory and processor needs.
- Lighthouse CI and pa11y-ci were resolved and audited; only Lighthouse CI was then run.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Task Tracking (Beads / bd)

Use `bd` for all tasks/issues (no markdown TODO lists). Root-level `AGENTS.md` defines the
session-end workflow and tracker context. The landing-local database currently requires
repair (`bd_000-projects-dxtq.9`); on the owner's workstation use the established umbrella
tracker at `/home/jeremy/000-projects`. Do not initialize, import or migrate the local database
to work around it. Code pushes and Beads data pushes are separate operations.

```bash
bd -C /home/jeremy/000-projects prime          # Refresh context
bd -C /home/jeremy/000-projects ready          # Start of session
bd -C /home/jeremy/000-projects update <id> --claim
bd -C /home/jeremy/000-projects close <id> --reason "Done"
bd -C /home/jeremy/000-projects dolt push      # Sync issue data
```

Elsewhere, establish the maintainer-designated tracker before making issue mutations.
The passive `.beads/issues.jsonl` export is not the source of truth.

## Repository Overview

Intent Solutions company site: accountable AI implementation. Lead with the customer's work, a defined outcome, inspectable evidence, and operating responsibility. The current conversion is **Request an outcome**, not a calendar booking. Practitioner access lives at learn.intentsolutions.io. Do not restore the old service brochure, vendor-led identity, static project counts, or unfinished partner offers.

Current authority: `000-docs/084-AT-DSGN-brand-family-contract.md`, `000-docs/085-AT-ARCH-site-map.md`, and `astro-site/src/data/site-map.mjs`. Older design and service documents are historical where they conflict. The route contract individually classifies every page; legacy URLs are non-indexable handoffs, not advertised services. Run `npm run build`, `npm run audit:indexability`, and `npm run audit:site-map` from `astro-site` before release. Browser checks: `python scripts/test-brand-polish.py <local-preview-url>` (Playwright Python with Chromium).

- **Active Project**: `astro-site/` (Astro 5.14 + React 19 + Tailwind 4)
- **Hosting**: Contabo VPS `intentsolutions` (167.86.106.29) via Caddy `file_server` at `/srv/intentsolutions/dist`. Deploy: push to `main` triggers `.github/workflows/deploy-vps.yml` (Tailscale OIDC + force-command SSH `/usr/local/sbin/deploy-intentsolutions`). No GCP / Firebase dependency — the marketing site is fully self-hosted as of 2026-06-10.
- **Analytics**: Umami at `https://analytics.intentsolutions.io` (self-hosted on the same VPS). Site ID `474bce85-f97d-409c-aba5-1e1ff36ee571`. Custom events via `window.umami.track('event_name', { props })`.
- **Deployed at**: https://intentsolutions.io
- **Plugin Marketplace**: https://tonsofskills.com/ (verify current catalog rather than hardcoding counts).
- **Customer action**: `/contact/?door=outcome`; no calendar funnel.
- **Proof**: link identifiable public artifacts and qualify what each demonstrates. No unverified counts, exclusivity claims, provider endorsements, or transplanted personal biography.
- **Legacy**: `99-Archive/` contains old React/Vite SPA (not in production).

## Commands

### Estate session recovery

Read `000-docs/089-AT-DSGN-financial-atlas.md` for the published atlas, release evidence,
source map and private presenter/AAR delivery status. The financial diagrams use Cathryn
Lavery's `diagram-design` v2.6 with 44 diagram grammars, pinned in that record; they are not
44 interchangeable themes. Preserve the illustrative-example disclosures (the word was "fictional"
until 2026-11-07; use "illustrative" for worked figures) and the proposed-model disclosures.
No successful website deployment proves adopted partner terms or completed legal agreements.

Presenter scripts were delivered privately; do not recreate them as a new unfinished task
or publish the source notebooks, scripts or email receipts into this repository.

### Development and verification

All commands run from `astro-site/` directory:

```bash
# Development
bun install              # Install dependencies
bun run dev              # Dev server at localhost:4321
bun run build            # Production build → dist/
bun run preview          # Preview production build
bun run audit:indexability  # SEO regression guard (sitemap/canonical/title/404)

# Design QA (needs a build; browser checks need Docker). Standard: tests/TESTING.md
npm run qa:static        # CSS validity, raw-colour ratchet, contrast matrix
npm test                 # Every browser check, in the pinned Playwright container
npm run test:visual      # One folder: also test:journeys, test:a11y, test:responsive
npm run ratchet          # Compare measurements with tests/baselines/ after npm test
npm run perf             # Lighthouse CI, three runs per page
npm run test:report      # Open the last HTML report
bash scripts/design-qa.sh tests/journeys/site.spec.ts   # Single spec
```

Never regenerate a screenshot baseline to make a failure pass. A baseline change needs a
`tests/visual/BASELINE-LOG.md` row and a harness re-pin (`scripts/audit-harness init` from
the repository root); the steps are in `astro-site/tests/TESTING.md`.

## Architecture

### Astro + React Islands Pattern

Pages are static Astro files; interactive sections use React islands with `client:load` (immediate) or `client:visible` (lazy) hydration:

```astro
<Contact client:load />   <!-- the request form: hydrates immediately -->
<Footer client:load />    <!-- footer disclosures -->
```

- **Pages**: `src/pages/*.astro` — File-based routing, static content
- **Layout**: `src/layouts/Layout.astro` — SEO (astro-seo), Organization + WebSite JSON-LD, Umami analytics, `noindex` prop for utility pages
- **React Islands**: `src/components/*.tsx` — the contact form and footer; no animation libraries (removed with the unreachable components on 2026-10-24)
- **Styles**: `src/styles/tokens.css` (all colour; see `DESIGN.md`) and `src/styles/global.css` (Tailwind 4, fonts, shared classes)

### SEO posture (pinned 2026-05-25, see `000-docs/079-OD-AUDT`)

- `trailingSlash: 'always'` + `build.format: 'directory'` — every URL canonical form ends with `/`. Internal links must match (no redirect hops).
- `@astrojs/sitemap` with content-aware filter — excludes `/thank-you/`, `/404/`, and every `/field-notes/<slug>/` whose frontmatter `canonical` host ≠ `intentsolutions.io` (the 50+ field-notes that cross-post to startaitools.com).
- `public/robots.txt` references `https://intentsolutions.io/sitemap-index.xml`.
- Branded `src/pages/404.astro` with `noindex` → `dist/404.html`; Caddy `handle_errors` serves it on unmatched paths (real 404 status, not soft-404 homepage).
- Regression guard `scripts/audit-indexability.mjs` runs in CI before deploy.

### Form Submission Flow (VPS forms-api)

```
User submits the request form or the readiness assessment → POST /api/forms/contact (or /api/forms/partner)
  → Caddy reverse_proxy on the VPS to 127.0.0.1:8090
  → forms-api.service (Node, /srv/forms-api/server.mjs)
  → Honeypot check + validation (message 10 to 4,000 characters, interest enum) + per-IP rate limit (3/hr, shared by contact and partner)
  → Lead email to the owner's inbox over SMTP (lead-delivery.mjs)
  → If delivery fails: dead letter /srv/forms-api/data/business-leads.ndjson for replay
  → Return JSON response
```

**Email, not Slack** (since INC-2026-11-22; Slack and Buzz are retired for leads). No auto-reply to the submitter, no Firestore, no Cloud Functions. The submitter sees an inline confirmation; the owner gets the lead email, marked "email unverified". Source of truth for the service: intent-os `ops/host/services/forms-api/README.md`.

The assessment (`/assessment/`, `src/components/Assessment.tsx`) reuses the contact endpoint: `interest: 'consulting'` and a plain-text summary in `message` (scores, stage, goal, size, role, timeline, note, `source: assessment`), built by `summarizeForLead` in `src/data/assessment.mjs`. Scoring is deterministic and client-side; `npm run test:assessment` checks it. The result shows even when the post fails.

**Lead context** (`astro-site/src/lib/lead-context.mjs`): a link into the site may say what the visitor was looking at (`?src=tos&art=pack&slug=<slug>` on any page, `&svc=<service-slug>` on the contact link; each service page's "Request an outcome" button adds its own `svc`). `Layout.astro` folds those keys into `sessionStorage` on every page, the contact form shows them as "You are asking about …" with a remove button, and both forms send them as an optional `context` object. Only fixed enums and slugs are read: no URL, referrer or free text. The form service cleans the same fields again and never refuses a request over them (intent-os `ops/host/services/forms-api/lead-context.mjs`; keep the two rule sets in step). Contract checks: `npm run test:lead-context` (part of `qa:static`).

Umami events: `contact_submitted {door, interest, service, source}` (catalog slug or `none`; site host or `direct`); `assessment_started`, `assessment_step {index}`, `assessment_completed {stage}`, `assessment_submitted {stage, goal}`. Inbound UTM from Tons of Skills: `utm_source=tonsofskills&utm_campaign=services`.

Caddy block in `/etc/caddy/Caddyfile`:
- `handle /api/forms/* { reverse_proxy 127.0.0.1:8090 }` (must come BEFORE the static `handle { ... }` block — see runbook `tonsofskills-forms-api.md` for the directive-ordering gotcha).
- Frontend was migrated from `/api/contact`+`/api/partner` to `/api/forms/contact`+`/api/forms/partner` on 2026-05-07.

The legacy `astro-site/functions/` Cloud Functions directory was removed on 2026-06-10 — see the SEO/cleanup audit doc. Canonical zod schemas for the form payloads live next to each form component (`src/components/Contact.tsx`, `src/pages/resellers.astro`).

### Testing Infrastructure

- **Standard of record: `astro-site/tests/TESTING.md`** (thresholds, the route and width matrix, how to change a baseline). Practice and agents: `000-docs/095-OD-STND-design-engineering-practice.md`.
- One Playwright config (`astro-site/playwright.config.ts`), four projects: `chromium`, `firefox`, `webkit`, `iphone-emulated` (WebKit with an iPhone profile; emulation, not a device). Routes and widths live in `tests/routes.ts`.
- Specs: `tests/journeys/`, `tests/a11y/` (axe), `tests/responsive/` (overflow, tap targets, focus not obscured), `tests/visual/` (screenshots, gold-area budget).
- Browser checks run in the pinned Playwright container (`scripts/qa-container.sh`), which is what makes screenshots comparable. The suite makes no network calls: Overpass is served by the site itself (`public/fonts/`), and any other external request is answered empty and recorded.
- Existing debt is held by ratchets in `tests/baselines/` (a count may fall freely; a rise needs a `RATCHET-LOG.md` row). Do not add `|| true` to a gate.
- `npm run ratchet` also fails a run in which any expected check or screenshot did not run. A single-spec run wipes the last measurements on purpose; use `npm run ratchet -- --only <name>` after a partial run.
- Thresholds, baselines and workflows are hash-pinned: `scripts/audit-harness verify` (repository root). Editing any pinned file, including a workflow, needs `scripts/audit-harness init` in the same pull request.
- Reports: `tests/reports/` and `test-results/` (both ignored).
- Project subagents for design work are in `.claude/agents/`; each file states what it may write.

### CI/CD (GitHub Actions)

**Deploy VPS** (`.github/workflows/deploy-vps.yml`):
- Triggers on push to main (paths `astro-site/**` or the workflow itself) and manual dispatch.
- Pre-deploy gate runs `npm ci` + `npm run build` + the indexability, site-map, discovery and estate-bar audits + the design QA gates (harness verify, `qa:static`, the baseline guard, browser checks in the pinned container, ratchets and run completeness, Lighthouse) + the Python browser journeys.
- Deploy job uses the reusable `jeremylongshore/.github` `vps-deploy.yml` — Tailscale OIDC → force-command SSH on the VPS → `/usr/local/sbin/deploy-intentsolutions` does `git fetch + npm ci + astro build + atomic rsync` to `/srv/intentsolutions/dist`. Health check at `https://intentsolutions.io/healthz`.
- Smoke validation: `.ok == true` on the healthz response.
- **Known issue**: when the Tailscale OIDC trust credential at `login.tailscale.com/admin/settings/trust-credentials` is broken, automated deploy fails at the "Connect Tailscale" step (HTTP 403). Manual fallback: `ssh intentsolutions '/usr/local/sbin/deploy-intentsolutions'`, run as the `intentsolutions` user exactly as the CI force-command does. **Never with sudo**: a root run leaves root-owned files in `/srv/intentsolutions/` that the next unprivileged CI deploy cannot overwrite (cleaned up 2026-10-17). The same rule applies to every `/usr/local/sbin/deploy-*` script. Tracked as bead `OPS-b78`; the Tailscale trial expiry that blocks CI deploys is intent-os bead "Tailscale trial expired".

**Release** (`.github/workflows/release.yml`):
- Auto-detects version bump from commit messages (BREAKING→major, feat→minor, else patch).
- Updates package.json, creates git tag + GitHub Release with changelog.

## Design System

**Read `DESIGN.md` (repository root) before touching colour.** Every colour comes from `src/styles/tokens.css`, in three tiers: primitives (the only place a literal may appear), semantic tokens (`--surface-page`, `--text-primary`, `--action-primary-bg` and the rest), and two surface modes (`data-surface="night"` and `"paper"`). Pages and components read the semantic tokens only. Every region of a page declares a surface through `region()` in `src/data/surfaces.ts` (`data-surface` plus `data-region`); region differences are component CSS choosing among semantic tokens, never a token redeclared outside `:root` and the two surfaces. The older `--intent-*` and `--color-*` aliases are gone. Fonts stay in `global.css` (`--font-body`, `--font-display`). Do not write literal hex/rgb or `font-family` values in pages or components; `npm run lint:tokens` fails a new literal, and `npm run check:contrast` must list any new text-on-surface pair. Its first lines are the Hallmark check stamp (waivers, rewordings and dismissals on the record); keep them current when the homepage changes and re-run `node ~/.claude/skills/hallmark/scripts/sloplint.mjs` with `--render` where the skill is installed.


| Class | Purpose |
|-------|---------|
| `card-slate` | Semi-transparent cards with backdrop blur (not used on the homepage) |
| `button primary` / `btn-primary` | The one primary action: gold with a night label on night, night with a paper label on paper. One set of button rules for the whole site, in `global.css` |
| `button secondary` / `btn-secondary` | The one outlined action; border `--action-secondary-border` (3:1 or better on its ground) |
| `btn-sm` | Smaller button padding |
| `text-hero` | 3.5rem/2.5rem mobile hero text |
| `text-h1` | Heading size with tight tracking |
| `transition-smooth` | Cubic-bezier transitions |

Identity on screen: Night & Gold, night-led (the Night & Gold amendment to `000-docs/084`; decision record `000-docs/097`). Night `#102733` carries the navigation, title blocks, the closing block and the footer; paper `#F2F7F9` carries reading; gold `#E1A51D` is an accent on night only (the mark, the one primary action, the lane line). Two grounds, no light and dark toggle, Overpass throughout and self-hosted. Logos and the font are hash-checked copies of the brand kit (`npm run check:brand-kit`); never redraw or edit them here. Team portraits are files on the raised night ground in `public/images/team/raised-night/`. The shared estate bar (`estate-bar/`, `000-docs/088`) is not restyled from this site. The generated atlas and financial diagrams keep their earlier colours until their own token pass. `084` is the brand rule of record; where it and this paragraph disagree, `084` wins. The contact form is a React island; core company and directory content is static Astro. Legacy animation libraries and components are not visual authority for current pages.

## Key Pages

| Route | Purpose |
|-------|---------|
| `/` | Customer outcome, inspectable work, method, accountable team, request |
| `/contact/` | Request and inline success/error state |
| `/assessment/` | Five-minute AI readiness self-assessment; result with stage, three service links and a 90-day direction |
| `/about/` | Team and operating responsibilities |
| `/how-it-works/` | Engineers door: the joining process in order (CPN copy doc 056) |
| `/alliance/` | Firms door: proposed alliance FAQ, labelled Proposed until the agreement is final (CPN copy doc 054) |
| `/support/` | Existing agreements and repository support channels |
| `/projects/` | Public work and evidence discovery, not a sales catalog |
| `/estate/` | Connected company and operating atlas entry point |
| `/estate-blueprint.html` | Generated eight-view operating blueprint |
| `/estate/economics/` | Financial teaching index and eleven chapter routes |
| `/field-notes/` | Engineering blog index (posts cross-post to startaitools.com; canonical there) |
| `/site-map/` | Human directory of current company pages and related properties |
| `/terms/`, `/privacy/`, `/acceptable-use/` | Existing published policies |
| Legacy service and `/learn/` routes | Individual noindex handoffs defined in `src/data/site-map.mjs` |

Astro page routes are slash-terminated; standalone generated diagrams intentionally use
`.html` URLs. The audit guard rejects any sitemap URL whose canonical isn't self-referential.

## Content Guidelines

**Do**:
- Lead with the business work the visitor needs AI to do.
- Explain how the outcome is defined, tested, and operated.
- Link the relevant evidence and state its limits and freshness.
- Keep Request an outcome as the primary customer action.
- Route engineers to `/how-it-works/` (then Learn request-access), firms to `/alliance/`, and existing customers to Support.
- Write partner standing exactly as "Select Services Partner in the Claude Partner Network".
- Keep every source page in the route contract and test its links and indexing.

**Don't**:
- Make a model vendor the company identity.
- Publish prices, packages, partner enrollment, or response-time guarantees without an approved current offer.
- Present demos as purchasable or production-ready merely because they are listed.
- Add newsletter promises before signup, consent, delivery, and unsubscribe are verified.
- Reintroduce Firebase / GCP dependencies on the marketing site — it's fully self-hosted now (Umami analytics, VPS hosting, forms-api on the VPS).

## Testing baseline (2026-05-01 — Intent Solutions Testing SOP)

This repo participates in the **Intent Solutions Testing SOP** per `~/.claude/CLAUDE.md` § "Intent Solutions Testing SOP" and the VPS-as-the-home program (`OPS-5nm`, Priority 6).

**Installed**: `@intentsolutions/audit-harness` v1.4.0 vendored at `.audit-harness/` (see its `PROVENANCE`) with wrapper at `scripts/audit-harness`. Initialised 2026-12-02: `.harness-hash` pins the workflows plus the files listed in `.harness-hash-extra-patterns`.

**Commands**: `scripts/audit-harness {verify, init, list, escape-scan --staged}`.

**Next step**: run `/audit-tests` to produce `TEST_AUDIT.md`. See `000-docs/078-OD-SOPS-audit-harness-baseline-2026-05-01.md`.

**Upgrade**: `AUDIT_HARNESS_VERSION=vX.Y.Z curl -sSL https://raw.githubusercontent.com/jeremylongshore/audit-harness/main/install.sh | bash`. Or run `/sync-testing-harness` from any session.

## Reference docs

- `000-docs/089-AT-DSGN-financial-atlas.md` — atlas sources, research limits, diagram authority, release and delivery status.
- `000-docs/079-OD-AUDT-search-console-indexing-audit.md` — SEO posture, robots.txt rationale, subdomain noindex hardening (§ 4a), GSC actions.
- `000-docs/078-OD-SOPS-audit-harness-baseline-2026-05-01.md` — testing harness baseline.
- `000-docs/search-console-url-audit.csv` — per-URL audit data from the SEO regression cleanup.

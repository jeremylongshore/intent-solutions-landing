# 100 · Buyer consensus and offerings positioning

**Status:** Approved by the owner 2026-12-10 ("i approve it all"): catalog, ways to start with
durations, headline and navigation. Built in the same pull request. Owner direction 2026-12-10: "we sell everything Snowman Labs sells." This
document turns that into a service catalog, a page architecture and copy. Nothing here is
published until the claims gate in section 7 is cleared.

**Relationship to earlier decisions.** `084` and `085` retired the old service brochure. That
brochure was organized by capability (`/ai-agents/`, `/cloud/`, `/private-ai/`) and listed things
we could build. This proposal is organized by buyer problem and every page ends in inspectable
evidence. It replaces the "no services section" position only when the owner approves it; the
legacy URLs stay non-indexable handoffs either way.

---

## 1. What buyers want (the consensus)

Across the 2026 surveys, small and large buyers want the same five things. The words change by
size; the needs do not.

| # | What they want | Evidence |
|---|---|---|
| 1 | **Get the pilot into production.** Most AI work stalls between demo and daily use. | MIT NANDA *GenAI Divide* (2025): about 5% of custom enterprise tools reach production; partnered efforts succeed roughly twice as often as internal builds (secondary reporting, 67% vs 33%). RSM 2026 middle market: 86% say AI is in operations, 36% have it embedded in core processes. |
| 2 | **Prove the return.** Leadership asks what the spend returned and engineering cannot answer. | LeadDev 2026 (591 leaders): 31% measure AI impact, 68% name missing metrics as the top AI challenge. Sonar: 36% measure and can see results. Jellyfish 2026: 42% cite rising AI tool cost. |
| 3 | **Keep it safe and governed.** Privacy, security, review of AI-written code. | Upwork Q1 2026: data privacy and security is the top barrier (49%). Intuit (34,000 SMB owners): privacy, fear of errors, uncertainty. LeadDev: 46% have formal AI policy. Sonar: teams with standards and controls report 50%+ ROI more often (32% vs 19%). |
| 4 | **Proven expertise, fast deployment, not the cheapest bid.** | Futurum: over half rank technical expertise above price; deployment support 43%, speed 39%. Gartner Digital Markets 2026: proven capability dominates. BCG/AWS: 75% see partners as major ROI contributors, only 58% satisfied with their partner mix. |
| 5 | **Pay for outcomes, keep control.** Outcome-linked terms and owning the result. | HFS 2026: 70% of enterprise buyers adopting or committed to outcome-based pricing for AI services. Mid-market: SaaS cost and vendor lock-in recur (Snowman's whole mid-market track is built on it). |

**The buyer split that matters for copy:**

- **Enterprise and scale-up engineering leaders (CIO, CTO, VP Engineering).** Pain: backlog
  outruns the team, legacy eats senior time, AI coding tools bought but ROI invisible.
- **Mid-market owners and operators (CEO, COO, 50 to 2,000 employees).** Pain: no engineering
  team, manual re-keying between systems, rising SaaS bill, one person who understands the
  critical system, "do something with AI" with nobody trustworthy to say what is real.

Snowman Labs serves both with one delivery model and two vocabularies. That is the right call
and we should copy the structure, not the claims.

## 2. What the market sells (competitor pattern)

Reviewed 2026-12-10: Snowman Labs (all 102 sitemap URLs), Caylent, Bounteous, Thoughtworks,
Synapx, Gend, ClaudeLog, Opsio, Understanding Data, Uvik, BigData Boutique, Improving, plus the
Cognition alliances (McKinsey, Cognizant, Infosys, WWT).

1. **Everyone leads with a named, timeboxed first step.** Snowman: 8-minute AI readiness
   assessment. Caylent: Agentic SDLC Catalyst workshop. Synapx: 2 to 5 day bootcamp. ClaudeLog:
   enablement sprint. We lead with a free-text form.
2. **Everyone shows the engagement arc with weeks on it.** Snowman: Assess (weeks 1-2), Pilot
   (3-6), Enable (7-12), Scale (ongoing).
3. **Everyone sells the same catalog:** agentic delivery, AI coding enablement, legacy
   modernization, governance, ROI measurement, custom software or integration for mid-market.
4. **Almost everyone is anchored to one vendor** (Anthropic, Cognition, Copilot).
5. **Proof is testimonials, logos and targets.** Snowman's "40-60%" is labelled a target. Its
   "400+ projects" and Clutch reviews predate the agentic work. Nobody publishes failed results.

## 3. Our position

**We sell what the market sells. We prove it differently.**

- **Model-agnostic.** The tool follows the task: Claude Code, Codex, Devin, Cursor, Copilot,
  open models. Select Services Partner in the Claude Partner Network; OpenAI Partner Network
  Registered Partner. Neither is exclusive.
- **Inspectable proof.** Public source (Tons of Skills), published evaluations including the
  failures (Labs), versioned definitions (Evals), field notes. Competitors ask for trust; we
  show receipts.
- **Operate and hand over.** Frame, Build, Prove, Operate ends with your team running it, with
  an exit path agreed up front.
- **A bench, not a body shop.** 100+ full-stack agentic engineers, 20+ Claude Certified
  Architect (CCA): Foundations, trained in one method and matched to the work. This answers
  Snowman's "400+ projects" with capacity they cannot show.

**One-line positioning:** Production AI work, proven before you pay for scale.

**Headline candidates (homepage hero):**

1. "Your AI pilot works. We get it into production." (Strongest. Speaks to buyer need 1.)
2. "Bring us the work you need AI to do. We'll show you the receipts." (Keeps the current line.)
3. "Agentic engineering you can inspect before you buy."

Approved: option 1 for the hero, the current line kept in the lede.

## 4. Service catalog

Two tracks, one method. Each service names the buyer, the pain in their words, what we deliver,
and the evidence a visitor can inspect.

### Track A: Engineering leaders

| Service | Buyer pain | What we deliver | Proof to link |
|---|---|---|---|
| **Agentic engineering delivery** | Backlog grows faster than the team | Senior engineers directing coding agents on your real backlog; working software every sprint | Tons of Skills repo and review history; field notes |
| **AI coding agent enablement** | Tools bought, adoption uneven, no playbook | Rollout of Claude Code, Codex, Devin or Cursor: standards, hooks, permissions, skills, review rules, team training | Tons of Skills (plugins and skills), Learn method |
| **Legacy modernization with agents** | Old systems eat senior time; nobody wants a big-bang rewrite | Agent-led mapping, documentation, test coverage, then incremental refactor | Field notes on migrations (select specific ones) |
| **AI governance, evaluation and ROI** | Can't prove return; can't trust AI-written code | Evaluation suites before release, review gates, metrics baseline (cycle time, cost per outcome, quality), reporting every sprint | Labs (including failures), Evals definitions, Bob's Big Brain receipts |

### Track B: Owners and operators

| Service | Buyer pain | What we deliver | Proof to link |
|---|---|---|---|
| **AI workflows in production** | People re-keying, chasing approvals, reconciling spreadsheets | The manual workflow automated end to end, with exception paths and a human in charge of the decisions that matter | Demos (business tools, industry workflows) |
| **Systems that talk** | ERP, CRM, warehouse, e-commerce connected by people | Integrations and one current view of the business | Demos; relevant field notes |
| **Own, don't rent** | SaaS bill rises every renewal | Replace the subscriptions that matter with software you own, sequenced to contract renewals | Case material when permitted |
| **Legacy rescue** | The system only one person understands | Recover source and knowledge, document it, make it safe to change | Field notes |

### Ways to start (engagement shapes)

Durations approved by the owner 2026-12-10. Prices are not published.

1. **AI Readiness Review.** Fixed scope. Output: current-state map, opportunities ranked by
   value, feasibility and risk, and a 90-day plan. Yours to keep whether or not you hire us.
   Proposed: 2 weeks.
2. **Production pilot.** One workflow or backlog slice, a test agreed up front, a first result in
   production. Proposed: 4 to 6 weeks.
3. **Enablement program.** Your team learns to run agents with standards, review and metrics.
   Proposed: up to 12 weeks.
4. **Embedded team.** Bench engineers inside your organization, under an MSA and SOW.

Optional later: a self-serve online assessment like Snowman's. It captures leads but needs a
form flow, a scoring model and privacy review. Not first.

## 5. Site architecture

**Navigation (proposed):** Services · How we work · Proof · About · Field notes. Primary
button: **Start with a readiness review** (or keep **Request an outcome** until the review is an
approved offer). "The estate" and the Financial atlas move to the footer and the site map; they
serve the network, not buyers.

**New routes** (each added to `src/data/site-map.mjs`, indexable):

```
/services/                                  hub: two tracks, four ways to start
/services/agentic-engineering/
/services/ai-coding-agent-enablement/
/services/legacy-modernization/
/services/ai-governance-and-roi/
/services/grok-bot-systems/                 track B (added 2026-12-16)
/services/claude-cowork-setup/              track B (added 2026-12-16)
/services/chatgpt-workspace-agents/         track B (added 2026-12-16)
/services/ai-team-setup/                    track B (added 2026-12-16)
/services/ai-workflows/                     track B
/services/systems-integration/              track B
/services/own-your-software/                track B
/services/legacy-rescue/                    track B
/services/readiness-review/                 entry offer, once approved
```

Legacy URLs (`/automation/`, `/agents/` and the rest) stay noindex handoffs; their `next` may
point at the matching new service page once it exists.

**Homepage hero:** one headline, two buttons (primary action plus "See services"). Engineers and
firms move to a strip below the fold.

**Service page template** (same order on every page; Snowman's order, our proof):

1. H1 in the buyer's words, one paragraph naming their pain.
2. Three pains as cards.
3. What we deliver (plain list).
4. How it runs: Frame, Build, Prove, Operate, with the proposed weeks once approved.
5. **Proof you can inspect**: 2 to 4 linked artifacts, each with one line on what it does and
   does not show. This is the section competitors cannot copy.
6. Who it is for, and the tools we use (model-agnostic list).
7. Ways to start.
8. FAQ (5 questions, real objections).
9. Closing action.

Each page targets one buying search phrase (for example "Claude Code enablement",
"legacy application modernization services", "AI workflow automation for operations") and is
written on intentsolutions.io, not cross-posted.

## 6. Sample copy: AI coding agent enablement

> **Your team has AI coding tools. Now make them pay off.**
>
> Licences went out, usage is uneven, and nobody can tell leadership what it returned. We set up
> Claude Code, Codex, Devin or Cursor the way a production team needs it: shared standards,
> hooks and permissions, reusable skills, review rules for AI-written code, and a baseline so
> you can measure the change.
>
> **What you get**
> - A working configuration in your repositories: standards, permissions, hooks and skills.
> - Review gates for AI-written code, agreed with your senior engineers.
> - Hands-on sessions on your own backlog, not toy examples.
> - A metrics baseline and a sprint report: cycle time, throughput, quality, tool cost.
>
> **Proof you can inspect.** Tons of Skills, our open-source marketplace of plugins and agent
> skills for AI coding agents, with its full change and review history. Our evaluation results,
> including the ones that failed, at Intent Labs.
>
> **Tools.** We are model-agnostic. Select Services Partner in the Claude Partner Network; we
> also work with OpenAI, Cognition, Cursor and GitHub tooling.
>
> **FAQ.** Do we have to pick one tool? No. Will this slow our team down? The first sessions run
> on real tickets. How do you measure it? Against a baseline taken before we start. Who owns the
> configuration? You do; it lives in your repositories.

## 7. Claims gate (must clear before publishing)

Rules from `254`: never state headcount, certifications, customer counts or success rates
without current evidence. Cohort is not certification, certification is not the bench, the
bench is not a commitment.

| Claim | Evidence | Status |
|---|---|---|
| "100+ full-stack agentic engineers on the bench" | Owner, 2026-12-10 (supersedes the 2026-10-27 snapshot in `254` Part C) | Cleared. Publish as stated by the owner |
| "20+ Claude certified" | Owner, 2026-12-10 (supersedes the 2026-10-18 snapshot) | Cleared. Name the credential exactly: Claude Certified Architect (CCA): Foundations |
| Weeks on each engagement shape | Owner, 2026-12-10 | Cleared |
| Customer names or logos | Kobiton, Gotham City Limit and Nixtla: owner states each customer agreed (2026-12-17); logos are each company's own published mark | Cleared for `/customers/`. SAP Transport story written but off (`published: false`) until its owner approves in writing. Any new customer needs the same |
| Money figures in customer stories | Labeled estimates with stated assumptions and a public wage source (BLS, Florida minimum wage) | Allowed only as estimates, never as measured results (owner, 2026-12-17) |
| Percentage improvements | None measured | Do not publish targets dressed as results |

Wording: "A bench of 100+ full-stack agentic engineers, 20+ of them Claude Certified Architect
(CCA): Foundations, matched to your work." The owner updates the figures as the bench grows.

## 8. Build order

1. Owner decisions: approve the catalog, the four ways to start (with durations) and the
   headline.
2. Build `/services/` hub and the four Track A pages (strongest proof), then Track B.
3. Homepage hero and navigation change.
4. Readiness review page once the offer is approved.
5. Self-serve assessment at `/assessment/` (built December 11, 2026): six steps, deterministic
   scoring, result linking to three service pages, lead sent through the contact endpoint.
6. Tons of Skills → services (December 11, 2026): every plugin, skill, listing, blog and docs
   page links to `/services/` with `utm_source=tonsofskills`, and `services_click` counts the
   clicks per template (tons-of-skills-marketplace #1956). Baseline: 20 referred visits in the
   30 days to December 11, 2026; review after 30 days, target 200 or more a month.
7. Deferred, owner decision December 11, 2026: moving Demos (multiple owners, live dev-box
   apps, private client pages and 95+ references, for 52 visitors a month). Buyer and
   comparison articles are held and will borrow from the blog backfill later.

## Sources

- MIT NANDA via The Register: <https://www.theregister.com/software/2025/08/18/generative-ai-does-nothing-for-95-percent-of-companies/1118115>
- RSM Middle Market AI Survey 2026: <https://rsmus.com/insights/services/digital-transformation/rsm-middle-market-ai-survey>
- LeadDev, AI adoption has left strategy behind: <https://leaddev.com/ai/ai-adoption-has-left-strategy-behind>
- Jellyfish 2026: <https://jellyfish.co/blog/2026-engineering-leaders-shifting-from-ai-adoption-to-ai-accountability/>
- Upwork, State of AI in SMBs: <https://www.upwork.com/resources/state-of-ai-in-smbs>
- Intuit 2026 AI Impact Report: <https://www.intuit.com/blog/global-stories/ai-impact-report/>
- Futurum: <https://futurumgroup.com/press-release/ai-expertise-beats-price-52-of-organizations-prioritize-technical-skills/>
- HFS Research: <https://hfsresearch.com/research/foundation-scale-complexity>
- Verdantix Global Corporate Survey 2026: <https://www.verdantix.com/insights/report/global-corporate-survey-2026--ai-budgets--priorities-and-tech-preferences>
- Snowman Labs: <https://snowmanlabs.com/> (sitemap reviewed 2026-12-10)
- Caylent: <https://caylent.com/services/agentic-engineering-and-enablement>
- Claude Partner Network services directory: <https://claude.com/partners/services>

Survey figures come from the publishers' summaries or secondary reporting; several publishers
sell AI services or software. Verify against the primary report before quoting a figure in
public copy.

# Ratchet log

A ratchet baseline (`tests/baselines/*.json`) holds how much of a known defect exists. A count
may fall without ceremony: lower it with the update command and commit. A count that **rises**,
or a key or file that is **new**, is debt being accepted, and needs a row here in the same pull
request. `npm run check:baselines` fails the pre-deploy gate without one.

A row says who authorised recording the debt and why it is not being fixed now. Rows are never
edited or removed; a correction is a new row.

| Date | Pull request | What was recorded or raised | Authorised by | Why |
|---|---|---|---|---|
| 2026-12-02 | #111 | First recording of all seven ratchets on the site as built from `bc3c608`: axe, tap targets, focus not obscured, overflow, gold area, raw colours, CSS defects. | Jeremy Longshore (plan approved 2026-12-01) | The checks are new and the defects are not. They are recorded so the harness can land without changing a pixel; the redesign that follows pays most of them down. |
| 2026-12-02 | #113 | New gold-area keys for the estate page and Big Brain at 390 and 1440 (estate 2.6% and 0.7%, Big Brain 2.4% and 0.7% of the first screen). | Jeremy Longshore (redesign delegated 2026-12-01; independent critic required these pages be measured) | Both pages put a gold primary action on the first screen, so the 5% gold budget must be measured there. The values are recorded as measured; all are under the budget. |
| 2026-12-02 | #113 | Gold area contact@1440 raised from 1 to 2 tenths of a percent (0.1% to 0.2% of the first screen). | Jeremy Longshore (redesign delegated 2026-12-01; independent critic required a current-page cue on the contact page) | The navigation's Request an outcome action now shows the gold current-page underline on /contact/. Far under the 5% gold budget. |
| 2026-12-10 | #117 | New tap-target keys for the services hub and a service page at 375: 0 under 24px, 4 under 44px each. The 4 are the shared estate bar's Labs, Evals, Demos and Learn links, the same debt every route already carries. | Jeremy Longshore ("i approve it all", 2026-12-10) | Two new routes enter the matrix. Their own links are 44px targets; only the estate bar's existing debt is recorded. |
| 2026-12-10 | #117 | Gold area home@390 raised from 24 to 25 tenths of a percent (2.4% to 2.5% of the first screen). | Jeremy Longshore ("i approve it all", 2026-12-10) | The new hero (headline, stats row, See our services) moves the first screen's content; the gold primary action and mark are unchanged. Half the 5% gold budget. |
| 2026-12-10 | #118 | Lowered from a complete run: focus not obscured to 0 (the 4 stops were the estate bar's last link at phone width), tap targets lose the 4 estate-bar links on every route, gold area falls on routes where the bar's gold accent showed. | Jeremy Longshore (decisions delegated 2026-12-10) | The estate bar leaves the company site (`000-docs/088`, December 10 addendum), and its debt leaves with it. |
| 2026-12-11 | #121 | New tap-target key for the readiness assessment at 375: 0 under 24px, 2 under 44px. The 2 are links inside sentences in "What happens to your answers" (data retention notice, readiness review), which WCAG 2.5.8 exempts from the 24px minimum. The answer options are 48px targets; the service pages' new assessment link is its own 44px line, so services and service stay at 0. | Jeremy Longshore (plan approved 2026-12-11: "Build the assessment"; new screenshots and ratchet keys to be logged) | A new route enters the matrix. Recorded by hand from the targeted run because the second full local run was stopped for low memory; the hosted full run and `npm run ratchet` on the pull request confirm the value. |

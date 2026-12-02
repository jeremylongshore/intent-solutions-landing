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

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

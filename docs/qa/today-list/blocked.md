# Blocked: acceptance round 1, criterion C6

C6 ("Bring in from projects lists open project tasks with overdue and due-today first") failed in round 1: the reviewer
found no evidence of an overdue task at the top, because no test seeds one. The app code sorts `deadline <= today` first
(`bringable`, `app/js/today.js`), but that is read, not tested.

The fix is test-only (an overdue task in `app/js/today.test.mjs` and in the sheet seed of `scripts/check-today-browser.mjs`),
written out by the builder on 2026-11-30. It could not be applied: the design loop is in QA, and the house-rules hook
refuses source and script edits in QA until Eden types "skip design" (one change) or approves a build again.

Every other criterion (C1 to C5, C7 to C9) passed. No acceptance stamp was written.

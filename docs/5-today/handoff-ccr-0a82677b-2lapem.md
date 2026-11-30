# Handoff: Today to-do list

## What the work is for
A Today tab: one plain numbered list of today's tasks, added by typing and finished by ticking a box, with an optional button to bring in tasks from projects.

## Where it stands
All three steps (#291, #292, #293) are built: 337 unit tests pass and the Today browser check passes 81 of 81. The Bring in sheet is centred under the Today clipboard on a computer, as Eden asked. 18 older browser checks broke because the app now opens on Today; they are being updated to click to their tab.

## The next step
Finish the 18 browser checks and re-run the whole suite, then build the QA page and swap the four issues' labels to `needs review`.

## What is unverified
Autosave commits during the check fixes include regenerated old screenshots (for example docs/generated/quick-add); they still have to be put back from commit 0e60423. The full browser suite has not passed yet with the Today change. Removing a row on one device reaching another device is not covered by a test.

## The issue numbers
Parent #290 (Today tab: one plain list of today's to-dos); steps #291 (data, ticking, midnight), #292 (the tab), #293 (bring in from projects).

# Handoff: Today to-do list

## What the work is for
A Today tab: one plain numbered list of today's tasks, added by typing and finished by ticking a box, with an optional button to bring in tasks from projects.

## Where it stands
Built and in QA, with pull request #294 into main for the Today list only. 338 unit tests pass, the Today browser check passes 80 of 80, and every other browser check passes. Acceptance passed 8 of 9 points; the ninth (overdue tasks first) needs a test that the QA-stage edit lock blocks until Eden types "skip design". Issues #290 to #293 are labelled `needs review`.

## The next step
A pull request into main holds the Today list only. The remove proposal was kept out of it; restore `docs/plans/today-remove.html` from commit 7f55565 when Eden answers "Design approved: Remove ...". Build the QA page from the Today screenshots, then swap the four issues' labels to `needs review`.

## What is unverified
Removing a row on one device reaching another device is not covered by a test. Eden has not tried the build yet.

## The issue numbers
Parent #290 (Today tab: one plain list of today's to-dos); steps #291 (data, ticking, midnight), #292 (the tab), #293 (bring in from projects).

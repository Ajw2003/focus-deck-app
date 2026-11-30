# Acceptance criteria: Today list (approved "Today 1A 2A 3A 4A"; build plan docs/plans/today-list-build.html)

C1. Today is the first tab on a phone and on a computer, and the app opens on it (1A) | proof: still | page: docs/qa/today-list/round-1/built-desk-light.png
C2. Typing a task and pressing Enter adds it as a numbered row on today's list | proof: run | page: docs/qa/today-list/round-1/run-1.txt
C3. A ticked row stays where it is, crossed out (4A) | proof: still | page: docs/qa/today-list/round-1/built-phone-dark.png
C4. Ticking a brought-in project task marks it done in its project (2A) | proof: run | page: docs/qa/today-list/round-1/run-1.txt
C5. At a new day, unticked rows carry over first in the same order and ticked rows drop off (3A) | proof: run | page: docs/qa/today-list/round-1/run-1.txt
C6. Bring in from projects lists open project tasks with overdue and due-today first, each with its project name | proof: still | page: docs/qa/today-list/round-1/qa-test-copy-phone-sheet.png
C7. On a computer the Bring in sheet is centred under the Today clipboard (Eden's request) | proof: still | page: docs/qa/today-list/round-1/built-bring-desk-dark.png
C8. Nothing is wider than the screen at 390 and 1440 pixels, in light and dark | proof: run | page: docs/qa/today-list/round-1/run-1.txt
C9. The unit tests all pass | proof: run | page: docs/qa/today-list/round-1/run-3.txt

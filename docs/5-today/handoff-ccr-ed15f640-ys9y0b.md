# Handoff: storage full fix

## What the work is for
Stop Focus Deck losing changes when browser storage is full: the live save must win over old backups.

## Where it stands
Fixed on this branch: `writeLiveSave` in `app/js/state.js` drops backups oldest-first until the live save fits. 20 of 20 storage tests and 339 of 339 unit tests pass. Not on main yet, so not live.

## The next step
Open a pull request into main when Eden asks, so deploy.yml publishes the fix.

## What is unverified
The size of Eden's real saved data is unknown; if the live data alone is over the browser limit, trimming backups will not be enough.

## The issue numbers
None yet; this is an urgent bug fix outside issues #290 to #293.

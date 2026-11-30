# Handoff: storage full fix

## What the work is for
Stop Focus Deck losing changes when browser storage is full: the live save must win over old backups.

## Where it stands
A regression test (`app/js/storage-safety.test.mjs`, last test) reproduces the failure and fails on the current code. The fix in `app/js/state.js` is not applied: the QA-stage edit lock refused it.

## The next step
When Eden types "skip design", add `writeLiveSave` to `app/js/state.js` (retry the live save after dropping the oldest backup on QuotaExceededError), call it from `saveStateLocal`, and run `node --test app/js/*.test.mjs`.

## What is unverified
The size of Eden's real saved data is unknown; if the live data alone is over the browser limit, trimming backups will not be enough.

## The issue numbers
None yet; this is an urgent bug fix outside issues #290 to #293.

# Handoff: storage full fix

## What the work is for
Stop Focus Deck losing changes when browser storage is full: the live save must win over old backups, and the data should take less room.

## Where it stands
Built on this branch. The live save is lz-string compressed behind an `lz1:` marker, and plain JSON from older saves still loads. Backups live in IndexedDB, with the old localStorage list moved across on first open. An unreadable save is restored from IndexedDB, and saves are refused until that finishes. 339 of 339 unit tests pass, `scripts/check-storage-browser.mjs` passes 12 of 12 three times, and every other check-*.mjs browser check passes. Not on main yet, so not live.

## The next step
Pull request #295 (fix: stop losing saves when browser storage is full) is open into main. Once Eden merges it, deploy.yml publishes the fix and the phone picks it up on its next load.

## What is unverified
The size of Eden's real saved data, and how well it compresses, are unknown. Only Chromium was tried, not Safari or Firefox, and not a real phone. The eight shoot-*.mjs screenshot scripts time out on clean main as well, so they say nothing about this change.

## The issue numbers
None; this is an urgent bug fix outside issues #290 to #293.

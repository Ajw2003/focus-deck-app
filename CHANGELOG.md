# Changelog

What changed in this repo, newest first. One line per change: plain words first, exact detail after.
Started 2026-11-15; earlier changes are in the git history and in `docs/3-state/ProjectState.md`.

## Unreleased

- Ready to sell: Free (Today, Sort, Focus, More tools) and a one-time Pro licence for the other tabs and sync; existing users keep everything; Settings > Bring back a saved copy; the root page has features, screenshots, pricing and questions, plus privacy and terms pages (`app/js/pro.js`, `index.html`, `privacy.html`, `terms.html`, `docs/4-systems/pro.md`).
- Saved data is compressed and backups moved out of the way: the live save is lz-string compressed (about 6 times smaller in the browser check), and the 5 backups live in IndexedDB instead of localStorage (`app/js/state.js`, `app/js/vendor/lz-string.js`, `scripts/check-storage-browser.mjs`).
- Storage full no longer loses changes: old backups are dropped, oldest first, until the live save fits (`writeLiveSave` in `app/js/state.js`; test in `app/js/storage-safety.test.mjs`).
- Bring in from projects: tasks due today or overdue now come before in-progress and review tasks, as the design said (`bringable`, `app/js/today.js`).
- Browser checks: every one passes with Today first; `SCHEME=dark|light` runs half of check-note-faces so each run fits a minute (`scripts/check-note-faces-browser.mjs`).
- Older browser checks click to their own tab first, since the app now opens on Today (#292; scripts/check-*-browser.mjs, in progress).
- Bring in from projects on Today, centred under the Today clipboard on a computer (#293; `bringable` in `app/js/today.js`).
- The Today tab: first in the bar, the app opens on it, type to add and tick to finish (#291, #292; `app/js/today-view.js`).
- Today list: system doc, issues #290 to #293 and build plan page (`docs/4-systems/today-list.md`, `docs/plans/today-list-build.html`).
- Proposal for a Today to-do list tab, waiting on approval; no app code changed (`docs/plans/today-list.html`).
- Focus opens on one task, with the next step of every area (phone) or project (computer) beside it; "Choose…" opens the two questions (#283, `app/js/focus-view.js`, `app/js/app.js`).
- Roadmap shows four columns on a computer and the next step as a yellow note; a list shows 8 tasks and a "Show more" button (#284, `app/js/roadmap-view.js`).
- On Sort, Review and Triage the slip fills the clipboard with the pile behind it, one stamp and plain buttons; "After this one" is listed beside it on a computer (#285).
- The clipboard is bigger and its note fills it; the brass handle and "⋯" are plain buttons that say "More" (#282, `app/css/app.css`).
- Adds `nextStepOf` and `nextStepOfArea` (`app/js/pick-order.js`), one browser check (`scripts/check-roadmap-columns-browser.mjs`) and three screenshot scripts under `docs/generated/design-audit/`.
- Fixes found by shooting dark mode and 26 projects: Roadmap title and due chip readable in dark; four area notes on a phone; shorter phone Roadmap list (#286).

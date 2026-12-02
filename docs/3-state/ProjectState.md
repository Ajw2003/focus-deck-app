# Project State

> **2026-12-02:** ready to sell, apart from the shop itself. New people get Free (Today, Sort, Focus and a More tools tab); a Pro licence key unlocks Organize, Projects, Roadmap, Review and sync; existing users are founders with everything. Settings can bring back a saved copy. The root page sells it (features with screenshots, pricing, questions) and links new privacy and terms pages. Unit 344/344; `check-onboarding` 48/48, `check-settings` 33/33, `check-sync-setup` 22/22 (updated for Free); `check-pro-browser.mjs` 19/19, `check-site-browser.mjs` 27/27. Waiting on the owner to make the Lemon Squeezy store. See `docs/4-systems/pro.md`.

> **2026-11-15 (#281):** design audit built and passed Eden's QA; pull request into main open: Focus opens on one task with the next step of every area and project beside it; Roadmap is four columns on a computer with the next step as a yellow note; on Sort, Review and Triage the slip fills a bigger clipboard with the pile behind it; plain buttons carry words. See `docs/4-systems/desk-layout.md`.

> **2026-11-15:** projects are files in a wooden filing cabinet on Focus, Sort and the Projects tab (one drawer per area, A to Z, progress bars on the Projects tab); the app icon, favicon and top-bar mark are an oak drawer of files. Also fixed on Eden's data: choosing a project on the Roadmap no longer narrows Focus and Sort to it (2 of 26 folders); long rows no longer overlap; the clipboard keeps dark ink in dark mode; Sort has Not this one; Triage and Task details say what to do. See `docs/4-systems/wallets.md#the-filing-cabinet`, `view-switch.md`, `in-tray.md`, `triage.md`, `pwa-shell.md`.

> **2026-11-13:** Organize no longer freezes with hundreds of open tasks (Tidy up's "The same?" check compared every pair of titles in full); Settings has *Save a copy of my data*. See `docs/4-systems/tidy-up.md`, `docs/4-systems/local-storage.md`.

> **2026-11-12 (#272):** computer layout (>= 1100px): centred panel, Sort's nine steps listed beside it, Roadmap drawer and Task details beside the panel; Triage rows drag with the mouse; linked tasks open from Task details; a ★ makes a label the category; the explaining hint lines are gone; `scripts/check-all.sh` runs the unit tests, the feature-map check and every browser check. See `docs/4-systems/tabs.md`.

> **2026-11-12 (#264):** Sort is one thought at a time in nine steps (slip, then project, priority, labels, due date, part of, smaller steps, waits on, holds up, the receipt). Only the screens changed. See `docs/4-systems/in-tray.md`.

> **2026-11-12 (#267):** the Projects tab is back as the project list (a clipboard with Find, Sort by, My order) and New project in four steps; the Roadmap is one project. See `docs/4-systems/projects-tab.md`.

> **2026-11-12 (#259):** step 11 built: five tabs (Sort, Organize, Roadmap, Focus, Review); the Board and Projects screens are removed and the Roadmap has their features (Find a project, project order, Find a task). Mentions of the Board and Projects screens below are history. See `docs/4-systems/tabs.md`.

## Headline: milestones 1-5 done, 6 started, 7-13 not started

Five of six milestones are done: four shipped and covered by passing tests, and the autonomous
check-in confirmed working by the user and then shelved. The redesign milestone has six of its
seven PRs built on this branch, pending merge. Milestones 7-13, added on 2026-09-26 from the 19
open GitHub issues, are all at 0%. There is no single overall percentage: the new milestones are
not sized, so averaging them with the finished ones would say nothing true.

## Status by milestone

| # | Milestone | % | Status |
|---|---|---|---|
| 1 | Core focus-picker PWA | 100% | Shipped, tested |
| 2 | GitHub issue sync | ~90% | Shipped, tested; two sync bugs reported 2026-09-28 (#93, #94) |
| 3 | Cross-device sync (Gist) | 100% | Shipped, tested |
| 4 | Claude integration (on-demand) | 100% | Shipped, tested, archived plan |
| 5 | Claude integration (autonomous check-in) | 100% | Works (user-confirmed 2026-09-26), shelved |
| 6 | Handcrafted redesign | ~93% (PRs 1-7 merged; PRs 8-9 built, pending merge) | PR 8 task rows (#97, #92) and PR 9 drag projects into order (project half of #73) built, pending merge; PR 11 drag tasks built, pending merge, next PR 12 select several; #95 (colour without right-click) fixed by PR 10, pending merge; also open: #90, #87 |
| 7 | Unsorted and focus flow polish | 0% | #70 #72 #74 #75 #76 #77 #89 #96 #69 open; #72, #75, #77 may be covered by PR #78 |
| 8 | Reordering and task status | ~50% | #73 (project half PR 9, task half PR 11) and #7 (task into another project, PR 11) built, pending merge, checked in real Chromium with mouse, touch and keyboard; selecting several is PR 12; #6 open |
| 9 | Usability and accessibility audit | 0% | #27 #46 open |
| 10 | GitHub depth and progress visuals | 0% | #36 #35 #39 open |
| 11 | Teams and shared repos | 0% | #51 #4 open |
| 12 | Time-of-day suggestions | 0% | #48 open; the user decided 2026-09-26 to delete energy fully, so #48 (if built) builds on labels and time of day, not energy |
| 13 | Pilot and public rollout | 0% | #44 open |
| 14 | Due dates, repeats and reminders | ~15% (PR 1 of 6 merged) | PR 1 of #106: stage colours, `dueSetAt`, skippable step, Settings defaults; #114 fixed 2026-10-11 (yellow by the day before it is due); PRs 2-6 not started |
| 15 | Consumer product: desk redesign, landing page, onboarding | 100% built (10 of 10), not deployed | Design agreed 2026-10-09 (mockup `docs/plans/redesign-directions.html`); plan `docs/plans/consumer-product.md`; #117-#126 built, checked in Chromium and merged on `ccr-1569909b-xe23b7` (2026-10-10), not yet deployed; nothing merged to `main` yet; see `docs/plans/consumer-product-handoff.md` |
| 16 | Sort in three parts, task ties, blockers-first focus (#180, #181, #182) | 100% built, in QA | #188 (#189, #190, #191) built on `AjsAgent/sort-steps` 2026-10-18; unit 195/196 on Windows (the one failure is the Windows-only service-worker path test); driven by hand in a real browser: search, new flag, notes, title edit, task moved between folders, subtask and waits-on saved, focus pick 20/20 to the only unblocker, Next step line and Start it. Not yet: the repo's Playwright browser checks (not installed here), deploy |
| 17 | Ties everywhere: Board, Projects and GitHub (#192) | 100% built, in QA | #193 tie lines on Board cards and Project rows, subtasks nested; #194 issue ids; #195 write ties to GitHub; #196 read ties on sync. All on `AjsAgent/sort-steps` 2026-10-18; unit 210/211 on Windows (the Windows-only service-worker path test). Board and Projects screenshots of the built app match the approved pictures. Not yet: any live GitHub call (mocks only), the tie-name scroll by hand, the Playwright browser checks, the pull request (held until aj has tested) |
| 18 | Calm by default (#198: #199 to #205, #210, #213, #216, #219) | 100% built, QA passed 2026-10-21 | Built on `AjsAgent/calm-build` 2026-10-19; one pull request for Aj's QA; Projects kept as today (1A) |
| 19 | Sort many at once and no length limit on thoughts | 100% built, in QA | Built 2026-10-24 on `claude/project-thread-9id7r4` (skip design): Select many on Sort (tick any number, then one project, labels and an optional group task), a backup copy saved first; the jotter grows with no limit, long thoughts file as first line + full notes. Unit 239/239; `check-bulk-sort-browser.mjs` 46/46; the other browser checks re-run (see the PR) |
| 20 | Step by step: one question per screen, every control a desk object (#261: #262 to #272) | 100% built, QA passed 2026-11-13 | Built 2026-11-12 to 2026-11-13 on `claude/project-thread-gryib9`; six tabs (Projects is its own tab); unit 321/321; `scripts/check-all.sh` 36/36 after Eden kept the dyslexia-friendly size; QA page `docs/plans/step-by-step-qa.html` |
| 21 | Today list: one plain list of today's to-dos (#290: #291 to #293) | 100% built, in QA, pull request into main open | Built 2026-11-30 on `ccr-0a82677b-2lapem`; Today tab first, app opens on it; Bring in from projects, centred on a computer; unit 338/338, `scripts/check-today-browser.mjs` 80/80, every browser check green; acceptance 8 of 9 (C6 needs a test, `docs/qa/today-list/blocked.md`); QA page `docs/plans/today-list-qa.html`; how it works `docs/4-systems/today-list.md` |

**After the merge (2026-10-10), on `ccr-1569909b-xe23b7`:** #131 and #132 (wallets let the page
scroll, and take a tap and a push-up in every mode; Swipe up mode retired), #133 (Category choices),
#128 and #129 (wallets laid flat with one click on a wide screen, projects as paper folders), and
#135 (one screen at a time from a side rail: Focus, Sort, Projects; the jotter on every screen; it
replaces #130's two-column desk). Checks: `check-wallet-touch-browser.mjs` 22/22,
`check-category-filter-browser.mjs` 11/11, `check-desktop-browser.mjs` 25/25, everything else still
green; unit 163/163.

**The Board (#140, built 2026-10-10, same branch):** a fourth screen, between Sort and Projects. Up
next, In progress and Done this week as columns of cards; tick, drag, ArrowLeft/Right and a phone
swipe move a card; "Mark in progress" sits under the sticky note. (Replaced on 2026-10-19 by the
calm Board, below.) Detail:
`docs/4-systems/styling.md#the-board-144`. Checked by `scripts/check-board-browser.mjs` (52 checks)
and `scripts/check-focus-doing-browser.mjs` (12). What is now true in the data:

- **`task.completedAt`** (a number, ms) is new. `setTaskStatus` sets it when a task goes to done and
  deletes it when the task is reopened (`app/js/mutations.js:147-153`). GitHub sync does the same when
  an issue closes or reopens (`app/js/github-sync.js:521`, `:536`, `:604-609`). Tasks finished before
  this have none; the Board then reads `updatedAt` (`finishedAt`, `app/js/board.js:17`).
- **The Gist merge carries it with the task.** Tasks merge whole, by the newest `updatedAt`
  (`mergeRecordList`, `app/js/merge.js:37`, used for tasks at `:79`). Every set or clear also stamps
  `updatedAt`, so the newest copy brings its `completedAt` (or its absence) with it. There is no
  per-field merge.
- **`ui.boardProject`** is the project the Board is narrowed to (null is all). It is kept per device
  in localStorage `focusdeck-board-project` (`app/js/app.js:142-158`), and is not synced.
- **`ui.boardCol`** was the phone's visible column; since the calm Board it is the open tab on every
  screen width, still memory only (`app/js/app.js:164`).

**Calm by default (#198, built 2026-10-19 on `AjsAgent/calm-build`, in QA):** the sticky header with the
centred jotter and a 232px side menu at 1100px and wider (#199); the Board as one tab at a time with
Find, Project and Filter (#200); Task details beside the Board (#201); one colour chip per card from a
Card colour list (#202); every setting as a folded row, plus a Comfort group (#203); plainer wording
(#204); fixes to small things that misbehaved (#205). Projects is unchanged (choice 1A). Detail:
`docs/4-systems/calm-board.md`. What is new in the data:

- **`state.comfort`** holds Movement, Softer colours, Card colour, Cards at once and Tasks past their
  date, each stamped and synced like the other settings (`defaultComfort`, `normalizeComfort`,
  `app/js/comfort.js`; read in `app/js/state.js:59`, `:149`).
- **Tasks past their date** now show amber "Past its date" by default; red "Overdue" is the Comfort
  option (`deadlineChip`, `app/js/state.js:373`).
- **Priority and due date on Board cards (#210, #211, #212, 2026-10-20):** found in aj's QA; every
  card with either shows one line with both (`glanceLine`, `app/js/board-view.js:52`), replacing the
  past-its-date line. Unit 225/225, all 13 browser checks pass.
- **Due colours (#213, #214, #215, 2026-10-20):** found in aj's QA; a task due today is always red
  (`app/js/due-stage.js:74`, `app/js/card-key.js:16`), and the yellow chip is stronger in light mode
  and on Board cards in both themes (`app/css/app.css:26`). Unit 228/228, all 13 browser checks and
  the contrast check pass.
- **Board project view (#216, #217, #218, 2026-10-20):** found in aj's QA; the tab numbers count what
  the list is narrowed to (`app/js/board.js:46`), and a picked project names the heading in its
  colour (`app/js/board-view.js:99`). Unit 229/229, all 13 browser checks pass.
- **Tray delete asks first (#219, #220, #221, 2026-10-20):** found in aj's QA; Delete under a
  thought opens the app's Cancel or Delete card (`app/js/app.js:536`). Unit 230/230, all 13
  browser checks pass.
- **The Board's view state** (`boardFind`, `boardFilterOpen`, `boardPcat`, `boardShow`, `boardShown`,
  `boardSelected`) is memory only (`app/js/app.js:164`); `ui.boardProject` is still kept per device.

## What's built / not built, per milestone

**15. Consumer product** — Built on `ccr-1569909b-xe23b7`, not deployed (#117-#126). Agreed design: the "Your pick" section of
`docs/plans/redesign-directions.html` (a lamp-lit desk of stationery: sticky note, index-card and
folder wallets, jotter, paper checkbox, Unsorted in-tray), screenshots in
`docs/generated/redesign-mockup/`. Plan and decisions: `docs/plans/consumer-product.md`. Ten child
issues #117-#126 under #116. Built: #117, the app now lives in `app/` with a forwarding root page
(`forward.js`), the manifest at the root keeping the install identity (`id "./"`, `start_url "app/"`),
the app's own worker (`app/service-worker.js`, cache prefix `focus-deck-app-shell-`) and a retirement
worker at the old root URL (`service-worker.js`); see `docs/4-systems/pwa-shell.md`. Checked in
Chromium under a `/focus-deck-app/` subpath (data survives, old worker and caches gone, fresh visitor
not forwarded, standalone forwarded); not checked: a real installed PWA's identity, iOS, the live
GitHub Pages deploy. Also built: #118, the landing page at the root (`index.html`, `site.css`,
`site.js`; `?about` skips forwarding), checked in Chromium (no sideways scroll at 390/1280 in both
themes, device-matched install tabs, forwarding cases); `beforeinstallprompt` did not fire on the root
page, so Install scrolls to the instructions. #119, the desk look for the focus area: the Low light
tokens and faces, the jotter, the sticky-note focus card, the paper checkbox with the biro cross-out
(`app/js/focus-complete.js`), the ticket-stub "Not this one"; see `docs/4-systems/styling.md`. The
due-now stage and light-mode High/Medium priority colours were darkened to keep contrast. #120 wallets: the focus picker is a folder wallet and an index-card
wallet (`app/js/wallet.js`, `docs/4-systems/wallets.md`), and "Choosing a card" (Swipe up / Tap / Tap
twice, default Tap twice) is a synced setting on the Settings page (`state.choosingMode`, merged like
`dueDefaults`). Dropped from the old picker: "+N more", "Show all N labels", and "1 urgent" (now
"top: Urgent"). Chromium check `scripts/check-wallets-browser.mjs`: 44/44. #121 the Unsorted in-tray:
slips in a tray, filed with the folder and flag wallets (`app/js/in-tray.js`, `app/js/in-tray-view.js`,
`docs/4-systems/in-tray.md`); dropped: "+N more"/"Show fewer", "N skipped for now" with "Go through
them again" (Later now sends a slip to the back), and the "· change" project chip. Chromium check
`scripts/check-in-tray-browser.mjs`: 46/46. #122 the note-writing setting (Handwriting / Print /
OpenDyslexic, self-hosted): `app/js/note-face.js`; Chromium check `scripts/check-note-faces-browser.mjs`:
64/64, OpenDyslexic loads offline; Kalam not seen on a real network (this sandbox blocks Google
Fonts). Offline: `app/js/icons.js` was missing from the worker's cache list (fixed); the worker install
and an offline reload are checked by `scripts/check-service-worker-browser.mjs` (run
`python3 generate_icons.py` first: the icons are generated, not committed). All on branch
`ccr-1569909b-xe23b7`; unit tests 134/134. #123 the desk look for the rest of the app: project folders, ruled task lists, paper editor, dialog, toast and Settings cards (CSS only, `docs/4-systems/styling.md#the-rest-of-the-desk`); also fixes the wallet cards drawing over the sticky topbar. Chromium tour `scripts/check-desk-screens-browser.mjs`: 60/60 at 390/1280 in both themes. #124 first-run onboarding (welcome, first folder, a few tasks, first pick, sync offer; once per device, not for existing data or a second device; replay from Settings > Help) and the no-projects empty states, `docs/4-systems/onboarding.md`; Chromium check `scripts/check-onboarding-browser.mjs`: 48/48. #125 guided sync setup (`app/setup.html`, `docs/4-systems/sync-setup.md`): one step per screen, the pasted key checked at once with each problem named (9 unit tests on fixture responses, not live GitHub), the first device makes the sync Gist and a second finds and pulls it; Chromium check `scripts/check-sync-setup-browser.mjs`: 22/22 with GitHub simulated. Unconfirmed: whether GitHub pre-fills the new-key form from the link. #126 Settings grouped (How it looks / How it works / Sync and GitHub / Help) with a setup checklist at the top, `docs/4-systems/onboarding.md#the-setup-checklist`; Chromium check `scripts/check-settings-browser.mjs`: 26/26. Resume from
`docs/plans/consumer-product-handoff.md`.

**14. Due dates, repeats and reminders** — Built, pending merge (PR 1 of #106, branch
`claude/due-stages-pr1`): `js/due-stage.js`, `task.dueSetAt`/`dueStages`, `state.dueDefaults` with its
merge rule, stage-coloured task deadline chips, the skippable lead-time step, the Settings "Due dates"
section; covered by `js/due-stage.test.mjs` and `js/due-dates.test.mjs`, checked in real Chromium
(`docs/generated/pr106/`). Not built: PRs 2-6 (red rises, time of day, repeats, in-app reminders,
phone notifications). Tasks that had a deadline before this PR are stamped with `dueSetAt` = now
on first load (`ensureDueSetAt`). See `docs/4-systems/due-dates.md`.

**1. Core focus-picker PWA** — Built: focus cards, priority chips (`js/render.js`), project
categories/colors, wide-screen sidebar (`css/app.css`), inbox capture and Unsorted sorting
(`js/mutations.js`), manifest + service worker (`service-worker.js`,
`manifest.webmanifest`). Not built: nothing outstanding.

**2. GitHub issue sync** — Built: pull/push issues, label<->category and label<->priority sync,
link/unlink, completion sync both ways, auto-sync on load/focus (`js/github-sync.js`,
`js/github.js:1-117`). Not built: nothing outstanding; see Traps in
`docs/4-systems/github-sync.md` for known sharp edges (still current behaviour, not gaps).

**3. Cross-device sync** — Built: Gist push/pull (`js/sync.js`), per-record `updatedAt` +
tombstone merge (`js/merge.js`). Not built: nothing outstanding.

**4. Claude integration (on-demand)** — Built: provenance labels read into
`task.claudeCreated` / `task.claudeCompleted` (`js/github-sync.js`), contract doc
`docs/4-systems/claude-integration.md`. The "Claude created"/"Claude completed" row chips
(`js/render.js`) were removed in PR 2 of the redesign (2026-09-26); #104 (2026-09-30) brought the
information back as a neutral "Claude created" chip plus a quiet spark/tick icon after the task title (`claudeMarks`, `js/render.js`).

**5. Claude integration (autonomous check-in)** — Built: the trigger itself
(`trig_01DrH7KqRxHMEzANb9kgbYKe`, daily at 13:00 UTC, push notification), per
`docs/archive/2026-09-21-claude-daily-checkin.md`. The plan's one open question — whether a fired
session can read the sync Gist, after an early attempt hit a proxy `403` — is closed: the user
confirmed on 2026-09-26 that it works, after tweaks to the plan and prompt that are not recorded
in this repo, and shelved it as less useful than expected. No code in this repo implements or
tests this milestone; it lives entirely in the trigger's stored prompt.

**6. Handcrafted redesign** — Built: the docs restructure (PR 1), "the cuts" (PR 2): the energy
system deleted outright (data, UI and GitHub sync alike), the Recently done strip, the Claude
chips, the "+ Priority" placeholder chip, and `migrate-from-artifact.html` all removed; the sync
row replaced by a top-bar sync icon; the project-pills row and filter bar folded into one project
list that's a sidebar at >=1100px and a drawer below it. And PR 3 (visual system): the five-size
type scale and three-radius token system (`css/app.css`), one raised card (`.focus-card`) with
everything else flat, Fraunces-italic section headings replacing uppercase micro-labels, every
emoji in the UI replaced by hand-drawn SVG line icons (`js/icons.js`), one accent colour for every
action button, GitHub label colours muted through `mutedChip()`, project colour reduced to
identity only (a dot, never a fill), and display-only label-name formatting
(`formatLabelName`, js/state.js). And PR 4 (control moves, plus one project at a time on wide
screens): task rows show only checkbox/title/labels/deadline/priority, tapping the title always
opens the editor (linked tasks too), which gains Focus on this / Open issue ↗ / Delete; each
project card ends with a collapsed "+ Add task" line; a project header's Edit link opens a panel
with the category picker and Remove project, replacing the header's own Remove button and
"+ Category" placeholder, and the header's controls no longer wrap onto a second line regardless of
name length (#83); the two add-project/add-repo forms are replaced by one field at the bottom of
the project list. And PR 5 (2x2 tiles / one project at a time, flipping PR 4's breakpoint per
Q26a/Q28): >=1100px now shows every visible project as its own tile, two columns, every tile the
same height (half the space below the sticky topbar, a JS-measured `--topbar-h` custom property),
scrolling inside itself when its tasks overflow (`.project-body`); <1100px shows only the selected
project's card, full width, the same way PR 4 did for wide screens, via `resolveSelectedProject`
(js/project-filter.js) and a persisted per-device selection (#82). And PR 6 (minimising comes back;
"All"/"One" becomes a per-device switch): a two-option segmented control in the project
sidebar/drawer header (`renderViewSwitch`, js/render.js) picks `ui.projectView`, persisted per
device (`focusdeck-project-view`) and resolved at load by `resolveProjectView` (js/project-filter.js)
-- a stored choice wins at every width, else "All" from 1100px and "One" below, same defaults as
before. The per-project minimise button and Collapse all are back, showing in "All" at every width
(`ui.projectCollapsed`, unchanged storage); in the wide-screen "All" tile grid, minimised projects
leave the grid and gather below it as header-only cards, two to a row, under a "Minimised" label
(`renderProjectsMain`, js/render.js) -- below 1100px in "All" they just show header-only in place,
one column. "One" is PR 5's one-project-at-a-time view, now available at every width; the shown
card always renders expanded and has no minimise button. See `docs/4-systems/styling.md`'s "Project
sidebar / Projects drawer" section and `docs/6-decisions/Decisions.md` (2026-09-27) for the calls
made along the way. And PR 7 (the "+ New" panel, 2026-09-28): the sidebar/drawer header always
carries a "+ New" button (`renderProjectSidebar`, js/render.js) opening a two-tab panel -- New
project, and GitHub repo (Your repos fetched on open and filterable, Paste, and a Create a new repo
on GitHub disclosure) -- replacing PR 4's one bottom field. A hand-made project's Edit panel gets
"Link to GitHub repo", turning it into a repo project in place (same id, name, colour, category,
hand-made tasks left unlinked) via `linkProjectToRepo`/`linkProjectToRepoOnGithub`
(js/github-sync.js); `upsertRepoProject` already found an existing project by `repoFullName` before
creating one, so this never creates a second project. See `docs/4-systems/github-sync.md` and
`docs/6-decisions/Decisions.md` (2026-09-28). And PR 9 (dragging projects into order, 2026-09-28,
built, pending merge): each project carries a `sortOrder` (`ensureSortOrder`, `moveProject`,
`positionBetween`, js/project-filter.js) and the sort menu gains "Custom order"; a grip on each
"All"-view project header and every sidebar/drawer row are drag handles, by mouse, pen, touch
(press and hold) and keyboard (`js/project-drag.js`); a move changes only the moved project's record
so the Gist merge carries it. Tested in `js/sort-order.test.mjs` and checked in real Chromium at
1440x900 and 390x844 (`docs/generated/pr9/`). Not built: unlinking a repo project back to
hand-made. And PR 11 (dragging single tasks, 2026-09-28, built, pending merge): tasks carry a `sortOrder`
(`ensureTaskSortOrder`, `taskOrderChanges`, js/task-move.js), every open task row has a `.task-grip`, and
a task can be dragged within its group, into the other group (status follows), and into another
project, including a minimised one or an empty group (`js/project-drag.js`, `moveTaskTo` in js/app.js);
keyboard moves within and across the two groups. A cross-project move into a repo project asks first
(`planTaskMove`, `js/move-dialog.js`) and then creates the issue, transfers it (GraphQL `transferIssue`)
or, for a different owner, moves in the app only; `upsertRepoProject` now matches issues to tasks across
all projects and `mergeStates` keeps one copy of a moved task. Tested in `js/task-move.test.mjs` and
checked in real Chromium at 1440x900 and 390x844 with GitHub stubbed (`docs/generated/pr11/`). The real
GitHub `transferIssue` call has not been run against GitHub itself. Not built: selecting several items
and dragging them together (PR 12), moving a task to another project by keyboard.

## The one thing that is not what it looks like

Nothing currently qualifies. (Until 2026-09-26 this section held the energy system — its UI was
switched off but the data model and label-sync logic still ran underneath; PR 2 deleted it
outright, so there's nothing to flag there any more. Before that it held the autonomous check-in,
whose Gist read was unconfirmed; the user has since confirmed it works, see milestone 5.)

## Cross-cutting issues that belong to no milestone

- **Add a task from any screen (#239), merged 2026-10-29 in #243, in aj's QA** (`docs/plans/quick-add-qa.html`).
- **Room to jot (#244), built 2026-10-29, in aj's QA:** on a phone the jotter's writing has its own line,
  with the stamp and Add below. The jotter's "To:" stamp
  and one-line add rows on project cards and the Board; see `docs/4-systems/quick-add.md`.

Nothing currently qualifies. (Until 2026-09-26 this held two items — the Claude chips being both
a shipped feature and a scheduled deletion, and `ENERGY_UI_ENABLED` masking still-live energy
data/sync logic — both resolved by PR 2: the chips are gone and the energy system was deleted
outright, so neither is a live discrepancy any more.)

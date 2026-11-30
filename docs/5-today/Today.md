# Today — 2026-11-30

## Today to-do list (design only, nothing built)

Eden asked for a plain list of today's to-dos: type a task, tick a box, and optionally bring in tasks from projects, never forced.
No list like it exists yet; the app has six tabs and the only "today" logic is the due-today rule in `app/js/pick-order.js:23`.
Proposal page: `docs/plans/today-list.html` (a working phone mock, checked in Chromium at 375px in light and dark).
Waiting on Eden's four answers: where the tab sits, whether ticking an imported task finishes it in its project,
what happens to unticked tasks at midnight, and where a ticked task goes. No app code has changed.

Approved the same day: "Design approved: Today 1A 2A 3A 4A". Issues #290 (parent) and #291 to #293 (steps) are open;
`docs/4-systems/today-list.md` says what the build must do. The build plan page `docs/plans/today-list-build.html` is
waiting on Eden's approval. No app code has changed.

Build plan approved the same day ("Build plan approved: Today"). Step 1 (#291) is built: `state.today`, `app/js/today.js`,
the Today mutations in `app/js/mutations.js`, merged like the inbox; 336 tests pass. Step 2 (#292) is built: the Today tab is first and the app opens on it (`app/js/today-view.js`);
`scripts/check-today-browser.mjs` passed 49 of 49 at 390x844 and 1440x900 in light and dark. Step 3 (#293) is being built,
with two touch-ups found in the screenshots: no view switch on Today, and a thicker strike on ticked rows.
Step 3 is built (`bringable` in `app/js/today.js`). Eden asked for the sheet to be centred with the Today clipboard on a
computer: done with `--main-mid` (`app/js/app.js` updateTopbarHeightVar) and a check that fails without it (860 vs 720).
The full browser suite found 18 checks broken by the app opening on Today (all passed on 0e60423); they are being
updated to click to their tab. An autosave commits screenshots the checks regenerate; they are put back from 0e60423
once the helper finishes. Done: the helper's chained waits broke the one-minute rule, so it was stopped and the checks
were run here in one-minute segments. All 32 browser checks pass (check-roadmap now expects seven tabs; check-note-faces
runs one colour scheme per run with SCHEME), 337 unit tests pass, and 285 regenerated screenshots were put back.
Bring in from projects now puts due-today and overdue tasks before in-progress and review ones, as the design said. The
test copy (sample data, one button) is published; QA page `docs/plans/today-list-qa.html`; #290 to #293 say `needs review`.
Eden asked how unfinished tasks are handled (they carry to the top of the next day) and for a way to remove a task:
a remove proposal (× per row, off Today only, Undo for 5 seconds) was drafted and reviewed, then kept out of the
pull request at Eden's request; it is at commit 7f55565 (`docs/plans/today-remove.html`), waiting on approval.
Eden asked for a pull request into main with the Today list only, to use it before approving the remove design: pull request #294.
Whole-feature acceptance round 1 (`docs/qa/today-list/round-1.md`): 8 of 9 pass; C6 fails for want of a test with an overdue
task. The test-only fix is blocked by the QA-stage edit lock; see `docs/qa/today-list/blocked.md`.

# Today — 2026-11-15

## Design audit of phone and computer (design only, nothing built)

Eden asked for an audit and fix of the design on phone and computer: next steps always clear, the most important
thing the biggest, good use of space, sticky notes for object permanence. The real app was shot on all seven tabs at
390x844 and 1440x900 with 8 projects, 56 tasks and 5 thoughts (`docs/generated/design-audit/shoot.mjs`,
`shoot-focus.mjs`). Measured: on Focus the paper covers 23% of the computer window and 51% of the phone window;
Focus opens on "Which project?" with 34 controls and asks a second question before any task shows
(`renderPicker`, `app/js/focus-view.js:56`); every screen is capped at 560px (`app/css/app.css:1391`, `:1408`, `:1425`).
Proposal page: `docs/plans/design-audit.html` (from `design-audit.json`), drawn in
`docs/generated/design-audit/mockups.html` and shot by `shoot-mockups.mjs`. Waiting on Eden's five answers
(what Focus opens on, the small notes on a phone, Roadmap columns, the clipboard frame, build order).

Approved the same day: "Design approved: design audit 1A 2A 3A 4* 5B", with Eden's own answer for the clipboard (keep it,
make it bigger, the notes fill it); see Decisions. The four drawings that answer changes were redone. Issues #281
(parent) and #282 to #286 (steps) are open; `docs/4-systems/desk-layout.md` says what the build must do. The build
plan page `docs/plans/design-audit-build.html` is waiting on Eden's approval. No app code has changed.

Build plan approved the same day; steps #282 to #285 built by builder helpers, each checked and touched up before the next.
Step 5 (#286) shot the build in dark mode and with 26 projects and found four faults (unreadable Roadmap title and
due chip in dark, phone Focus 200px too tall with 8 areas, phone Roadmap 33px too tall with a long list), all fixed.
How it works: `docs/4-systems/desk-layout.md`. Results: `docs/generated/design-audit/final-checks.txt`,
`final-shots.txt`, `final-fit.txt`. The checking page is `docs/plans/design-audit-qa.html`.
Eden typed "QA passed: design audit"; pull request into main opened from `AjsAgent/design-audit`.

# Today — 2026-11-11

- 2026-11-12: step 11 of "tabs that follow the flow" (#259): five numbered tabs (Sort, Organize, Roadmap, Focus, Review), jot box on every tab with J on desktop, Board and Projects screens removed into the Roadmap; see `docs/4-systems/tabs.md`.

## Friction audit and a proposal to get started (design only, nothing built)

Eden asked for an audit of what stops Focus Deck working at their size (400+ tasks, 25+ projects). The
real app was loaded with 26 projects, 420 tasks, 45 labels and 44 thoughts
(`docs/generated/friction-audit/seed-at-scale.mjs`) at 1440 and 390 wide. Main findings: Focus asks for
a choice from 64 cards before a task (27 folders and 37 labels; on a phone, two one-at-a-time
carousels), GitHub workflow labels become Focus categories (`categoryIdsForLabels`,
`app/js/github-sync.js:49`; only priority, in-progress and Claude labels are reserved, `:31`), Asap and
highest priority are not read as priority (`PRIORITY_ALIASES`, `:20`), and the Board orders Up next by
project and hand order only (`boardColumns`, `app/js/board.js:22`). The proposal page is
`docs/plans/friction-audit.html`, built from `docs/plans/friction-audit.json`. Eden then asked for
all four directions together, with Start here as a new screen beside Focus (not replacing it), and
pictures for every change. That combined plan is `docs/plans/friction-combined.html` (from
`friction-combined.json`), drawn in `docs/generated/friction-audit/mockups.html`; it replaces the
first page at the same published link and is waiting on Eden's three answers.

Part 2, asked for after the combined plan: priority needed on every add with one-tap due dates, Needs
review ranked above In progress (today it is only a GitHub label; tasks have only next, doing and done),
one shared carousel on phone and desktop (desktop shows five, arrow keys and mouse), and three new
steps: Tidy up, Triage and Roadmap. Page: `docs/plans/friction-part2.html` (from `friction-part2.json`),
drawn in `docs/generated/friction-audit/part2.html` and shot by `shoot-part2.mjs`. Published as a
separate page; the combined plan stays the base. Waiting on Eden's answers to both pages.
Eden then asked for areas so 26 projects don't crowd Roadmap, Tidy up and Triage. The design reuses
the existing project category (`state.projectCategories`, `app/js/state.js:44`; one per project as
`categoryId`, already a filter on Projects and the Board, `app/js/board.js:58`), renamed Areas, with
Eden's eight defaults (Learning becomes School; no category shows as Unsorted). Drawn as the
`areas-settings`, `roadmap-area`, `roadmap-one`, `tidy-area` and `triage-area-phone` pictures, added to
the same part 2 page with two more choices.
Eden then asked for Roadmap blocks to fill each row (now tagged Now, Next or Later instead of fixed
columns), a phone area row that never cuts a button off, and one All / Area / Project switch on every
screen (`view-every`, `view-sheet` pictures). That switch answers the "where does the area apply"
question, so it was dropped from Choices; four questions remain.

Part 3, tabs as steps: Eden asked for tabs that each name a step, with Projects and Board folded in
and no repeated views. Proposal: Capture (jotter, Sort), Plan (Tidy up, Triage, Roadmap; Roadmap with
the switch on Project replaces the Projects screen), Start, Focus (adds Board's In progress as 'Doing
now'), Review (Board's Done and Needs review). A status menu on each card replaces dragging between
Board columns (`BOARD_COLS`, `app/js/board-view.js:16`). Page: `docs/plans/friction-part3.html`, drawn in
`docs/generated/friction-audit/part3.html`; the table there maps every Projects and Board feature.

Part 3 redrawn to Eden's flow (2026-11-11): the jot box sits on every tab (J on desktop), and the tabs
are Sort, Organize (Tidy up, Triage), Roadmap, Focus (Start here on top) and Review. The Roadmap holds
sections, milestones and per-milestone Up next / In progress / Review / Done columns with drag in any
direction; each milestone has a user-set weight and measure. Four questions: Review as a fourth column,
starting weights, where Start here lives, removing the Board. The Capture/Plan/Start version is superseded.

Part 3 after Eden's review (2026-11-12): Focus stays the part 2 carousel; Sort picks its project from the
same carousel; Start here becomes the link 'Or let me pick for you'; pages carry fewer labels. Every page
is drawn on desktop and phone in `docs/generated/friction-audit/part3-pages.html` (`shoot-pages.mjs`).

Parts 2 and 3 approved 2026-11-12 (see Decisions). Build plan `docs/plans/friction-build.html` is
waiting on Eden's approval: parent issue #248, steps #249 to #259 in Eden's order (priority, Review
status, Areas, view switch, carousel, Review tab, Tidy up, Triage, Roadmap, milestone settings, tabs).
Eden tests once at the end, from one QA page with test steps for all eleven; I check each step myself first.

# Today — 2026-10-21

## Calm build: QA passed

aj replied "QA passed: calm by default" on 2026-10-21, after four rounds of fixes found on the phone:
due and urgency on cards (#210), due colours (#213), the Board project view (#216) and asking before a
tray thought is deleted (#219). Unit tests 230/230; all 13 browser checks pass; GitHub's `test` check is
green on b72de80. Pull request 209 is open and mergeable into `main`; merging waits on aj's word. The
issues stay labelled `needs review` until aj closes them.

# Today — 2026-10-19

## Calm build: built, in QA

All of #199 to #205 are built on `AjsAgent/calm-build`, with the docs (#208) and six out-of-date browser
checks (#206) brought up to date. One gap found by comparing screenshots was fixed: Board cards now say
"past its date" or "overdue". Unit tests 225/225; all 13 `scripts/check-*-browser.mjs` pass in Chromium;
GitHub's `test` check is green on be10174. Pull request 209 is open (Refs #198 to #208), every issue is
labelled `needs review`, and the QA page is `docs/plans/calm-build-qa.html`. Waiting on aj's QA reply.
Regenerated old-PR screenshots from the check runs are in `git stash`, not committed.

# Today — 2026-10-18

## Sort steps: the drafts were built on a stale copy (2026-10-18)

The local `main` was 105 commits behind `origin/main` (17d67b0 against f231bfd), so both sort-flow drafts
showed the old Unsorted card, not the current Sort screen (the in-tray, `app/js/in-tray-view.js`). The
first builder stopped on that mismatch before editing anything. The work moved to branch
`AjsAgent/sort-steps`, cut from `origin/main`, and the approved design was redrawn on the real screen:
`docs/plans/sort-steps.html`, prototype `docs/generated/sort-steps/prototype.html` (it imports the
app's own `sleeve`, `walletInner` and `mountWallets`). It is waiting on aj's confirmation. Local tests:
a stray `package.json` in the home folder (no `type`) makes a plain `node --test` fail 28 of 30 on this
machine, so they were run from a scratch copy with its own `{"type":"module"}`; CI is unaffected.


## Sort flow Asap proposal (design only, nothing built)

Issues #180, #181 and #182 (all labelled Asap) are proposed together, because all three change the
Unsorted card. The proposal page is `docs/plans/sort-flow-asap.html`, built from
`docs/plans/sort-flow-asap.json`. The clickable prototype is
`docs/generated/sort-flow-asap/prototype.html`, and `before.html` beside it draws today's card
with the real `renderInbox` (`js/render.js:230`). It is waiting on aj's six answers. Second draft, same day: aj found the one-card version too busy, so sorting became three steps (project, then kind and labels, then links) in `docs/generated/sort-flow-asap/prototype-steps.html`, and the focus card got at most one extra chip or line. Found while
prototyping: the kind cards are Reminder, Build and Fix (`js/state.js:300`), and a separate
"New labels, comma-separated…" box already exists (`js/render.js:208`).

# Today — 2026-09-27

## What today was

PR 3 of the handcrafted redesign: the visual system. A prior run of this PR was interrupted
mid-way by a session restart, with `css/app.css`, `js/render.js`, `js/state.js` modified and
`js/icons.js` plus two test files added but nothing committed; today's work picked that up,
fixed the one failing test it had left behind, finished the parts of the plan it hadn't reached
yet, and committed it in logical steps.

## What was done

- Fixed `js/render.test.mjs`: two assertions still expected the old tinted-pill/proj-chip markup
  (`--chip-color` style, `.tint-pill` class) for project identity, while `js/render.js` had
  already moved to neutral pills/chips with a `.proj-dot` — updated the assertions to match the
  code, per the "project colour is identity only" decision, rather than reverting the code.
- Replaced the last emoji in the UI with hand-drawn SVG line icons from `js/icons.js`'s paths:
  the brand-mark compass (`index.html`, `settings.html`, and the favicon `data:` URI), the
  settings gear, and the Projects drawer button (now an `.icon-btn` with `aria-label="Projects"`,
  keeping its id/aria-expanded/aria-controls/data-action); removed the 📥 before "Unsorted".
  Confirmed with a full emoji grep over every `.html` and `js/*.js`/`*.mjs` file: no matches.
- Updated both HTML files' Google Fonts `<link>` to also load Fraunces italic weights.
- Finished the `--r-control` migration the interrupted run had left partway done: `.btn`, the
  capture input/button, and `.project-cat-edit select` were still on `--r-pill`; `.toast-close`'s
  leftover literal `1.25rem` font-size is now `--text-h`; `.group-label`'s heading (rendered as
  `h4`) was on `--text-sm` instead of the plan's `--text-body`.
- Wrote `docs/4-systems/styling.md`'s "Visual system" section (five sizes, three radii, one
  raised card, heading style, icons, colour rules, label names) and fixed passages it made wrong
  (tinted project pills, the ⚙️/📥 emoji references).
- Updated `docs/3-state/ProjectState.md` (milestone 6: PR 3 built) and added a dated
  `docs/6-decisions/Decisions.md` entry for the interpretation calls PR 3's brief left open.

## What was deliberately not done

`generate_icons.py`'s PNG app icons were not regenerated — a separate asset pipeline this pass
didn't touch. PR 4 (task rows open the editor, collapsed "+ Add task", Remove/Add project
relocated) is not started; PR 3 changes nothing about controls or interaction, only appearance.

## What got surfaced that isn't today's job

- The interrupted run's own test/code mismatch (fixed today) is worth noting as a pattern: when
  resuming interrupted redesign work, re-run the full suite before assuming "29/30 passing" means
  the code is wrong rather than the test being stale.

## Next, in order

1. PR 4 — the control moves (task rows open the editor, collapsed "+ Add task", Remove/Add
   project relocated), per `docs/plans/handcrafted-redesign.md`.

---

# Today (continued) — PR 4, 2026-09-27

## What today was

PR 4 of the handcrafted redesign: the control moves, plus one project at a time on wide screens
(#82, #83).

## What was done

- Task rows (`renderTaskRow`, js/render.js): stripped to checkbox/title/labels/deadline/priority.
  A linked task's title is no longer an `<a>` to its issue — every title now opens the editor, the
  same `role="button"` span/role, Enter/Space included.
- Editor (`renderTaskEditForm`): added `renderTaskEditActions` — Focus on this (closes the form),
  Open issue ↗ `owner/repo#N` for linked tasks (a real link), Delete (`confirmDeleteTask`, shared
  with the old row's ×).
- Collapsed "+ Add task": each project card ends with a `.link-btn` line
  (`open-add-task`/`cancel-add-task`, `ui.addingTask`, not persisted) instead of an always-open
  form; adding a task re-renders a fresh, still-open, empty form.
- Project header: restructured into two always-present lines (name+controls, then badges) so a
  long name can never push the controls to a second line (#83); added `renderProjectEditPanel`
  (category select + Remove project, both moved off the header) behind a new Edit link.
- Add project/repo: replaced the two bottom-of-page forms with one field,
  `renderAddProjectField`, at the bottom of the project list; `add-project-field` in js/app.js
  picks the track-repo vs. add-project path with the existing `parseRepoInput`.
- One project at a time on wide screens (#82): `resolveSelectedProject` (js/project-filter.js,
  pure, tested) plus `ui.selectedProjectId` persisted per device
  (`focusdeck-selected-project`); CSS at >=1100px shows only `.is-selected` and drops the grid to
  one column; `scrollToProject` and the new `afterProjectAdded` branch on
  `matchMedia('(min-width:1100px)')` to select instead of scroll.
- Updated `js/render.test.mjs`, `js/project-filter.test.mjs`, `js/github-sync.test.mjs` for all of
  the above; added CSS for the new classes and ran `js/style-contract.test.mjs` clean.
- Updated `docs/4-systems/styling.md` (task rows/editor, project header/Edit panel, collapsed
  add-task, the sidebar/add-field/one-project-at-a-time sections), `docs/4-systems/github-sync.md`
  ("where the GitHub controls live"), `docs/3-state/ProjectState.md` and
  `docs/2-roadmap/Roadmap.md` (milestone 6 to ~100%, pending merge).

## What was deliberately not done

Verification against a real Chromium build (screenshots, the numeric #83 measurements, the
add-field's live repo-tracking behaviour) is reported separately in the PR's own report, not
duplicated here.

## Next, in order

1. Merge PR 4 (`claude/laughing-einstein-wtt7t6`) once reviewed.
2. Milestone 7 onward, per `docs/2-roadmap/Roadmap.md`.

# Today (continued) — PR 5, 2026-09-27

## What today was

PR 5 of the handcrafted redesign: flip PR 4's breakpoint per the same day's reversal of Q22b
(Decisions, "Wide screens get 2x2 tiles; one project at a time moves to phones"). >=1100px now
shows every visible project as its own tile, two columns, equal height; <1100px now shows only the
selected project, the same layout PR 4 had built for wide screens.

## What was done

- `js/render.js`: `renderProjectCard` — the collapse toggle/"Collapse all" are hidden at both
  widths now, so a saved collapsed flag is ignored for rendering unconditionally (not just for the
  selected card); wrapped the task groups, the "+N done" toggle, the done group and "+ Add task" in
  a new `.project-body` scroll region (`tabindex="0" role="region" aria-label="<name> tasks"`),
  keyboard-reachable and independently scrollable inside a fixed-height tile. `renderProjectSidebar`
  takes a new `isWide` argument: a wide-screen row carries no `.is-selected`/`aria-current` (there
  is no "current" project once every one shows as a tile), only a narrow-screen one does.
- `js/app.js`: `isWideScreen()`'s breakpoint is now a named constant (`WIDE_BREAKPOINT_PX`, still
  1100, still coupled to `css/app.css`'s media query only by both spelling it the same way).
  `scrollToProject` and `afterProjectAdded` are inverted from PR 4: at >=1100px they just scroll to
  the project's tile (already rendered, no selection to set); below it they select
  (`ui.selectedProjectId`, `focusdeck-selected-project`) and then scroll, same as PR 4's wide-screen
  branch did. Added `updateTopbarHeightVar()` (called on init and window resize) to set
  `--topbar-h`, the real measured topbar height the tile-height CSS calc reads back — chosen over a
  guessed constant since the topbar's height varies with width and content, the same reasoning
  `scrollToProject`'s own offset already used. Added `scrollOpenedFormIntoView(selector)`, called
  after opening a task's editor or a project's "+ Add task" form, so it scrolls into view *within*
  its tile (`scrollIntoView({block:'nearest'})`) rather than just onto the page.
- `css/app.css`: the >=1100px media query now sets `.projects-grid` to two columns with
  `grid-auto-rows:max(320px, calc((100dvh - var(--topbar-h, 64px) - 16px) / 2))` (so every row, not
  just the first, gets the same tile height) and makes `.project-card` a `min-height:0` flex column
  whose `.project-body` scrolls; a new <1100px query holds the one-project-at-a-time hiding rule
  and the sidebar's selected-row highlight that PR 4 had at >=1100px. `.project-card`'s
  `margin-bottom` is zeroed at >=1100px — `.card`'s own margin was stacking on top of the grid gap
  between rows, doubling it, until this fix (found via the Chromium row-height check below). The
  collapse toggle and "Collapse all" get an unconditional `display:none` (no width scoping — see
  the Decisions entry: they're gone at both widths now).
- Updated `js/render.test.mjs`: the collapsed-flag test now expects it ignored for every project,
  not just the selected one; added a `.project-body` markup check and a wide-screen sidebar test
  asserting no `.is-selected`/`aria-current`.
- Updated `docs/4-systems/styling.md` (project sidebar/drawer section, rewritten for tiles vs.
  one-at-a-time; the collapse-toggle invariant), `docs/3-state/ProjectState.md`,
  `docs/2-roadmap/Roadmap.md` (milestone 6 to ~95%, PR 5 pending merge), and
  `docs/6-decisions/Decisions.md` (one entry for the sidebar-highlight/`isWide`-argument call and
  the tile-height source, since the plan left both open).

## Verified in real Chromium (Playwright, headless off, the seeded 11-project state)

1440x900 and 1920x1080: two columns confirmed via `grid-template-columns`; all 11 tiles the exact
same height (409px / 499px); after scrolling to the first tile, tiles 1-4 land fully inside the
viewport; row 2's top is row 1's top + tile height + the 16px grid gap, within 1px, after the
margin-collapse fix above; the 55-task tile's `.project-body` has `scrollHeight` (2336px) far past
its `clientHeight` (293px), scrolls independently (`window.scrollY` unchanged while its inner
`scrollTop` moves), and a sidebar click lands the clicked tile's top 12px below the topbar with no
`.is-selected` class and no `aria-current`; the 113-character project name's Edit link still shares
line 1 with the name (#83); opening a task's editor and "+ Add task" both land inside the tile's
own scroll region; no collapse toggle or Collapse all anywhere; no JS errors beyond the expected
Google Fonts failure. One caveat, not a regression: the progress-bar offset is uniform (~85px)
across every tile except the 113-char-name one (~127px), because that name wraps to several lines
within a ~530-620px-wide tile column and grows line 1 itself — pre-existing #83/PR 3/4 behaviour
(the badges line's fixed `min-height` only equalizes line 2, not a wrapped line 1), not something
PR 5 introduced or was asked to fix.

390x844 and 820x1180: exactly one project card visible at both; the busiest project (55 tasks) by
default with no stored key; a drawer row tap selects another (`aria-current`, the card switches,
the drawer closes), survives a reload, and lands the card below the topbar — though for a short
project on a short page the browser's own max-scroll clamp can leave it well below rather than
flush against the topbar (there's nowhere further to scroll; not a defect, just page-length
physics); the focus card's project chip and adding a project via the drawer field both select their
project; no collapse toggle or Collapse all at either width.

Screenshots in `docs/generated/pr5/`: `desktop-1440-tiles`, `desktop-1920-tiles`,
`desktop-1440-tile-scrolled`, `desktop-1440-editor-in-tile`, `phone-one-project`,
`phone-drawer-selected`, `tablet-820-one-project`. Google Fonts is blocked in this sandbox, so
every screenshot shows the system-serif/sans fallback, not Fraunces/IBM Plex Sans.

## What was deliberately not done

Dragging projects into order (Q27a, PR 6) — explicitly the next PR in the plan, not this one.

## Next, in order

1. Push this branch and open PR 5 for review (the task said not to open the PR itself; that's
   left to whoever picks this up next).
2. PR 6: dragging projects into order (Q27a, the project half of #73).
3. Milestone 7 onward, per `docs/2-roadmap/Roadmap.md`.

# Today (continued) — PR 6, 2026-09-27

## What today was

PR 6 of the handcrafted redesign: minimising comes back, and "All" or "One" becomes a per-device
switch (see `docs/6-decisions/Decisions.md`, "Minimising comes back...").

## What was done

- A two-option segmented control ("All"/"One", `renderViewSwitch`, js/render.js) sits right under
  the "Projects" title row in the sidebar/drawer, styled as pills, `role="group"` with
  `aria-pressed` on the chosen option. `ui.projectView` is persisted per device
  (`focusdeck-project-view`) and resolved once at load by `resolveProjectView(stored, isWide)`
  (js/project-filter.js, pure, tested) -- a stored value wins at every width from then on; before
  that, "All" from 1100px and "One" below, matching the old width-only behaviour.
- The per-project minimise button and "Collapse all"/"Expand all" are back, showing in "All" at
  every width and left out of the markup entirely in "One" (`renderProjectCard`,
  `collapseAllButton`, js/render.js) -- the saved `ui.projectCollapsed` flags PR 5 left unused are
  now read (and written) again, unchanged storage.
- In the wide "All" tile grid, minimised projects are pulled out of `.projects-grid` and gathered
  below it in their own `.minimised-grid`, two to a row, under a "Minimised" label, in the same
  sort order (`renderProjectsMain`, js/render.js, new and directly tested) -- keeps #82's
  equal-height tile grid intact. Below 1100px in "All", minimised projects just show header-only
  in their normal stacked position; no separate group.
- `scrollToProject`/`afterProjectAdded` (js/app.js) now branch on `ui.projectView` instead of
  `isWideScreen()`: "One" selects and scrolls (closing the drawer first); "All" expands the target
  if it was minimised (restoring what `scrollToProject` did before PR 5 hid minimising) and
  scrolls. `isWideScreen()` now only decides the "All" layout's shape (tiles vs. stacked) and the
  view's width default.
- CSS: the `@media (max-width:1099px)`/`(min-width:1100px)` one-at-a-time/tile rules moved under
  `.view-one`/`.view-all` (set on `.main-col`); the unconditional `.collapse-toggle,
  [data-action="toggle-collapse-all"]{display:none;}` rule is gone (js/render.js decides visibility
  now, not CSS); a small `.collapse-toggle` rule and `.minimised-projects`/`.view-switch` rules were
  added.
- `js/render.test.mjs`: rewrote the stale "collapse toggle hidden everywhere" assertions to match
  minimising being back, added tests for the view switch's markup and the new
  `renderProjectsMain` (all/one, wide/narrow, the minimised group and its sort order).
  `js/project-filter.test.mjs`: added `resolveProjectView` tests (stored all/one wins at both
  widths; nothing/junk stored falls back to the width default). No `style-contract.test.mjs`
  changes were needed once `.collapse-toggle` got its own small CSS rule (removing the old
  `display:none` rule would otherwise have left it unstyled).
- Docs: rewrote `docs/4-systems/styling.md`'s "Project sidebar / Projects drawer" section around
  the switch and minimised group; one Decisions.md entry for the one interpretation call the task
  left open (the drawer stays open after switching, since the switch's own effect plays out in the
  list it sits in); ProjectState/Roadmap/README updated to say PR 6 is built.

## Verified in real Chromium (Playwright, headless off, the seeded 11-project state)

1440x900, no stored view: "All" chosen (`localStorage` empty, active pill "all"); 2 columns, all 11
tiles exactly 409px. Minimising 3 tiles (the busiest/55-task one plus two others) pulled them out of
the tile grid into a 2-column `.minimised-grid` (heights 148/148/106px -- the 113-char-name one is
taller since its name wraps); the remaining 8 tiles stayed 409px each with row 2's top matching
`row1.top + tileHeight + 16px gap` within 1px. "Collapse all" minimised all 11 (0 still uncollapsed
after; 11 total), "Expand all" restored all 11 (0 collapsed after). Re-minimising the same 3 and
reloading kept the same 3 in the minimised group (`focusdeck-collapsed-projects` round-tripped).
Clicking a minimised project's sidebar row expanded it (`is-collapsed` gone) and scrolled it to 79px
below the topbar.

1440x900, switching to "One": exactly one project card visible (the busiest, 55 tasks, with no
stored selection); no `.collapse-toggle` and no `[data-action="toggle-collapse-all"]` anywhere in
the DOM. A sidebar row click selected another project (`aria-current="true"`, the visible card
switched to it) and a reload kept both the "one" view and that selection. Switching back to "All"
restored the 2-column tile grid; the minimised group was gone because switching to "One" and back
doesn't touch `ui.projectCollapsed` -- the 3 minimised from the block above were a fresh browser
context by then, so there was nothing to restore in this run (each Playwright context starts with
empty storage; the persistence itself was already confirmed above).

390x844, no stored view: "One" chosen (checked the drawer's active pill after opening it, since the
switch itself lives in the drawer at this width); one project card visible. A drawer row tap
selected another project, closed the drawer, and showed that project's card. Switching to "All" in
the drawer left the drawer open (the decision above) and switched the main column to every project
stacked (11 of 11 visible, 11 minimise buttons). Tapping the first minimise button collapsed that
card (`is-collapsed`); "Collapse all" (reopening the drawer to reach it) collapsed all 11. Reloading
kept "All" as the active pill.

# Today (continued) — PR 7, 2026-09-28

## What today was

PR 7 of the handcrafted redesign: a "+ New" panel for projects and GitHub repos (pick one of yours,
paste one, or create one), and linking a hand-made project to a repo — Q29a, Q30c, Q31a/#39's repo
half, per `docs/6-decisions/Decisions.md`.

## What was done

- `js/github.js`: `listYourRepos()` (`/user/repos` with `affiliation=owner,collaborator,organization_member`,
  wider than the existing owner-only `listRepos()`), `createRepo(name, isPrivate, description)`
  (POST `/user/repos`), and `ghFetch` now attaches GitHub's own `message` to a thrown 403 and reads
  it on 422 (`err.githubMessage`), so the "+ New" panel can show GitHub's real wording.
- `js/github-sync.js`: `untrackedRepos` (pure, tested — drops already-tracked and excluded repos,
  case-insensitively), `isValidRepoName`/`REPO_NAME_RULE`, `createRepoAndTrack`, `linkProjectToRepo`
  (pure — keeps id/name/colour/category/hand-made tasks, refuses if another project tracks the
  repo), `linkProjectToRepoOnGithub` and `linkProjectToRepoByInput` (the network halves). Confirmed
  and tested that `upsertRepoProject` already finds an existing project by `repoFullName` before
  creating one, so linking never creates a second project.
- `js/render.js`: `renderProjectSidebar`'s header always carries a "+ New" button
  (`aria-expanded`/`aria-controls`), opening `renderNewPanel` (New project / GitHub repo tabs — Your
  repos with a filter box past 8, Paste, a Create-a-repo disclosure, or a Settings line with no
  token) under the header row. Removed `renderAddProjectField` and its bottom-of-list markup.
  `renderProjectEditPanel` gained a "Link to GitHub repo" row (hand-made projects only) opening
  `renderLinkRepoPanel` inline.
- `js/app.js`: `ui.newPanel*` and `ui.linkPanel` state (not persisted); handlers for opening/closing
  the panel, switching tabs, fetching repos, Track/Paste/Create, the Edit panel's Link
  chooser, and Escape closing whichever panel focus is inside and returning it to the button that
  opened it. Every result/error shows inline in the panel it happened in, not the toast (see
  today's Decisions.md entry for why).
- `css/app.css`: `.new-panel`/`.repo-list`/`.repo-row`/`.new-repo-disclosure`/`.field-error` and
  friends; `.link-repo-panel{flex-basis:100%}` so the Edit panel's inline chooser sits below its own
  "Link to GitHub repo" toggle instead of wrapping ahead of it in the Edit panel's flex row (caught
  in the Chromium pass below).
- `settings.html`: a token step for **Administration: Read and write**, "only needed to create new
  repos from Focus Deck; everything else works without it."
- Tests: `js/github-sync.test.mjs` (`untrackedRepos`, `isValidRepoName`, `linkProjectToRepo`
  including the refusal, `linkProjectToRepoOnGithub` reusing the linked project), `js/render.test.mjs`
  (the "+ New" button always in the header, the panel's markup for both tabs and the no-token line,
  the Edit panel's Link row and inline chooser). `js/style-contract.test.mjs` passed unchanged once
  every new class had a CSS rule.
- Docs: `docs/4-systems/github-sync.md` (the "+ New" panel's tracking/creating/linking, doc-ref
  17bf), `docs/4-systems/styling.md` (replaced the old add-field section, added the Edit panel's
  link row), `docs/3-state/ProjectState.md` and `docs/2-roadmap/Roadmap.md` (PR 7 built), `README.md`
  (how to add projects and repos), one Decisions.md entry for the interpretation calls (the
  excludedRepos rule, the 100-repo pagination cap, inline vs. toast, the shared `ui.linkPanel` slot).

## Verified in real Chromium (Playwright, headless off, the seeded 11-project state, GitHub stubbed)

1440x900: "+ New" sat at (visible, in-viewport) top of the header with all 11 projects loaded; the
panel opened directly under the header row (its top at the header's bottom edge). New project added
a 12th project card and closed the panel. GitHub repo tab, Your repos listed exactly the 10
untracked repos out of 11 stubbed (`me/fresh-one` through `me/fresh-nine` plus `someorg/collab-repo`
— `Octo-Org/Octo-Repo` was correctly left out, matching the seed's tracked `octo-org/octo-repo`
case-insensitively); the filter narrowed to `me/fresh-one` alone. Track added a repo project card
with exactly 3 task rows (the stubbed issues). Paste with `someone/else` added another project.
Create posted `{"name":"my-new-repo","private":true,"description":"A test repo","auto_init":true}`
and the new repo then appeared as a project. A stubbed 403 on create showed "GitHub refused: your
token needs Administration: Read and write to create repos. See Settings. (Resource not accessible
by personal access token)" inline; a stubbed 422 showed GitHub's own "name already exists on this
account" inline. With no token, the GitHub repo tab showed only the Settings line, no Track/Create
UI. Escape while focus was inside the panel closed it and returned focus to `#new-panel-toggle`.

Linking: opening "Empty Garden" (hand-made)'s Edit panel, Link to GitHub repo, listed the same 10
untracked repos; picking `me/fresh-two` (private) turned it into a repo project (12 → 12 project
cards, no new one created) with 3 issue tasks and a "Private · GitHub ↗" badge, name still "Empty
Garden". Pasting `octo-org/octo-repo` (already tracked by the long-named project) into "Busiest
Workshop"'s own Link chooser showed the refusal inline: "octo-org/octo-repo is already tracked as
“A Very Long Project Name That Used To Wrap The Header Controls Onto A Second Line And Push The
Progress Bar Down”." — and Busiest Workshop was untouched.

Caught and fixed in this pass: the Edit panel's `.link-repo-panel` (inside `.project-edit-panel`'s
flex row) wrapped ahead of the "Link to GitHub repo" button that opens it, since the wide panel
didn't fit the row's remaining space; `flex-basis:100%` fixed it, confirmed by bounding-rect checks
before/after.

390x844 (drawer): "+ New" visible without scrolling, panel opened under the header, above the
All/One switch — screenshot at `docs/generated/pr7/phone-drawer-new-panel.png`.

No JS errors beyond the sandbox's Google Fonts TLS failure (confirmed separately: the only
`requestfailed`/non-OK response on a plain load is `fonts.googleapis.com` with
`ERR_CERT_AUTHORITY_INVALID`) and two harmless 404s from an unrelated background call
(`/user`/`/gists` from the app's own auto-sync-on-load, not stubbed in every scenario — pre-existing
behaviour, not part of this PR). The 403/422 console entries during the create-repo scenarios are
the test's own stubbed failures, already asserted as handled above.

Screenshots: `docs/generated/pr7/desktop-new-panel-project.png`,
`desktop-new-panel-your-repos.png`, `desktop-new-panel-create.png`,
`desktop-link-in-edit-panel.png`, `phone-drawer-new-panel.png`. Fonts render as the system
sans/serif fallback in every shot (the sandbox proxy blocks Google Fonts), not Fraunces/IBM Plex
Sans.

## What was deliberately not done

Unlinking a repo project back to hand-made (Q30c said linking only). `listYourRepos()` doesn't
follow GitHub's `Link` pagination header past the first 100 repos — `ghFetch` doesn't expose
response headers, so this was noted as a cap rather than built around (see today's Decisions.md
entry). Dragging projects into order is PR 8.

## What got surfaced that isn't today's job

Nothing beyond the `.link-repo-panel` flex-wrap bug above, which was fixed in this same PR rather
than filed separately, since it was caught and understood before the pass finished.

## Next, in order

1. PR 8 — dragging projects into order (Q27a, the project half of #73).
2. Milestone 7 onward, per `docs/2-roadmap/Roadmap.md`.

Every tile/card's progress-bar offset from its own top was a uniform 85px, except the 112-character
project name (offset 127px) -- its name wraps to multiple lines and grows line 1 itself, the same
pre-existing #83 behaviour PR 5's report already noted (the badges line's fixed `min-height` only
equalizes line 2, not a wrapped line 1); not something this PR introduced or was asked to fix. No
JS errors beyond the expected Google Fonts failure in this sandbox.

Screenshots in `docs/generated/pr6/`: `desktop-all-with-minimised`, `desktop-one`,
`desktop-sidebar-switch`, `phone-one`, `phone-all-with-minimised`, `phone-drawer-switch`. Google
Fonts is blocked in this sandbox, so every screenshot shows the system-serif/sans fallback, not
Fraunces/IBM Plex Sans.

## What was deliberately not done

Dragging projects into order (Q27a, PR 7) -- explicitly the next PR in the plan, not this one.

## Next, in order

1. Push this branch (the task said not to open the PR itself; that's left to whoever picks this up
   next).
2. PR 7: dragging projects into order (Q27a, the project half of #73).
3. Milestone 7 onward, per `docs/2-roadmap/Roadmap.md`.

## 2026-09-28 — next, in the order the user set

1. **PR 8: task rows split 75% title / 25% chips (#97, #92).** The title sits in the left 75% of
   the row beside the checkbox; the chips (priority, labels, deadline) are anchored right in the
   other 25%; neither leaves its zone. Replaces PR 4's rule where a long title took the whole line
   and dropped its chips underneath.
2. **PR 9: drag projects into order** (the project half of #73).
3. **PR 10: drag tasks into order** (the task half of #73; whether #7, dragging a task into another
   project, joins it is still to be asked).

The roadmap now carries all 21 open issues, including the nine opened since 2026-09-27 and #69,
which was missed when the roadmap was first written. Surfaced, not in the order above: #93 and
#94 are GitHub sync bugs (reopening milestone 2 at ~90%), raised with the user on 2026-09-28.

## 2026-09-28 — PR 8 built (pending merge)

Task rows are now checkbox + title zone (left 75%) + `.task-chips` zone (right 25%, chips
right-anchored, wrapping inside it; over-long labels ellipsised with the full name in `title` and
`aria-label`). `.task-main` is gone. Measured in real Chromium at 390, 1440 and 1920 wide; no chip
left its zone. Screenshots in `docs/generated/pr8/` (fonts fall back in the sandbox). Fixes #97 and
#92 once merged. Next: PR 9, dragging projects.

## 2026-09-28 — PR 9 built (pending merge)

Dragging projects into order (the project half of #73). Each project has a `sortOrder`; the sort menu
has "Custom order"; the grip on each "All"-view header and every sidebar/drawer row are drag handles
(mouse and pen after 4px, touch after a 350ms hold, arrow keys on the grip, Alt+Up/Down on a row), with
a ghost, dashed placeholder, drop line and edge auto-scroll. A move changes one project record, so the
Gist merge keeps two devices' moves. Unit tests in `js/sort-order.test.mjs`; checked in real Chromium
(mouse, touch via CDP touch events, keyboard) at 1440x900 and 390x844; screenshots in
`docs/generated/pr9/` (fonts fall back in the sandbox). Judgement calls are in Decisions, 2026-09-28
("Calls made while building drag-to-reorder"). Next: PR 10, dragging tasks.

## 2026-09-28 — PR 10 built (pending merge)

Colour without right-click (#95). The project Edit panel has "Colour" and (with a category)
"Category colour" inputs; the task editor's label list has a swatch per label. `input` previews,
`change` commits through the same mutations right-click uses. Right-click on desktop is unchanged.
`cssColorToHex` gained a `#rrggbb` fast path so the render tests run without a DOM. Checked in real
Chromium at 390x844 (touch) and 1440x900; screenshots in `docs/generated/pr10/` (fonts fall back in
the sandbox). The native picker cannot be driven, so `input`/`change` events were dispatched by hand.

## 2026-09-28 — PR 11 built (pending merge)

Dragging single tasks (the task half of #73, and #7). Tasks have a `sortOrder`; every open row has a
grip (mouse and pen after 4px, touch after a 350ms hold, ArrowUp/ArrowDown on the grip, crossing
between In progress and Up next); a task can be dropped into either group of any project (the other
group changes its status), on a minimised project's header, or into an empty group ("Drop here"). A
move into a project with a GitHub repo asks first: hand-made task creates and links an issue, a linked
task in a repo of the same owner is transferred with GraphQL `transferIssue`, a different owner moves
in Focus Deck only and keeps its link. Offline targets and a task's own repo never ask. A sync no
longer re-imports a moved task, and the Gist merge keeps one copy of it. 61 unit tests pass (new:
`js/task-move.test.mjs`); checked in real Chromium at 1440x900 and 390x844 with GitHub stubbed;
screenshots in `docs/generated/pr11/` (fonts fall back in the sandbox). Not run against real GitHub:
the `transferIssue` mutation. Judgement calls are in Decisions, 2026-09-28 ("Calls made while building
task dragging"). Next: PR 12, selecting several items.

# Today — 2026-10-11

## #114 fixed (one-day due dates)

The user's answer on what was wrong: a task due tomorrow should go yellow sooner. `dueStage` now
returns yellow from the midnight before the due day (`dayBeforeStart`, `app/js/due-stage.js`)
unless a yellow lead time was chosen for that task; the Settings preview follows. Unit 176/176
(due-stage also under America/Denver, Pacific/Auckland, Europe/London); in Chromium a task added due
tomorrow shows `due-yellow`; `check-settings-browser.mjs` 26/26. #102 the user reports fixed. Next:
the desktop layout not filling the space.

## Wide screens fill the work area

Focus, Sort and Board no longer stop at 1320px; they span the work area in line with the header.
Seen in Chromium at 1366, 1920 and 2560 wide; desktop 34, board 52, desk-screens 60, focus-doing 12
and wallets 42 checks all pass. Open with the user: space below Focus, margins at 2560, folder height.

## No separate topbar on a wide screen

At the user's request the wide-screen topbar is part of the desk: brand larger in the corner above
the rail, sync and Settings at the foot of the rail, jotter unchanged, no band or rule. Phone
unchanged. Seen in Chromium at 1366, 1440 (light), 1920 and 2560 wide and 390 (phone).

## Tidy up screen (#255, step 7)

A sixth tab, "Tidy up", groups open tasks that look finished, repeated or forgotten (review, replaced, same, 60 days untouched). Keep/Close/Merge only mark; Confirm closes the marked ones in the chosen view like Done, with Undo. See docs/4-systems/tidy-up.md. Seen in Chromium at 390 and 1440 wide.

## Triage screen (#256, step 8)

A seventh tab, "Triage", ranks the open tasks in the view into Now (3), Next (8) and Later (the rest, folded) by seven rules, one ranking shared with Focus (`pick-order.js`). Drag, Alt+Up/Down or the phone buttons save your own order, which wins; "Reset to the rules" clears it. "Or let me pick for you" now picks from Now. Tidy up's Confirm leads here. See docs/4-systems/triage.md. Seen in Chromium at 360, 390 and 1440 wide.

## Roadmap screen (#257, step 9)

An eighth screen, "Roadmap": a row per project with a card per milestone (All / Area), or one project's sections and milestones with four columns (Up next, In progress, Review, Done) in the open one; drag, Alt+Arrow or phone buttons move tasks, milestones and sections; GitHub issue milestones and parent tasks become milestones. On a phone Tidy up and Triage share an "Organize" tab so seven tabs fit. See docs/4-systems/roadmap.md. Seen in Chromium at 360, 390 and 1440 wide.

## Milestone settings (#258, step 10)

Click a milestone's name on the Roadmap: a dialog (a bottom sheet on a phone) sets how much it counts toward the project (a slider; the others rescale, always 100) and how it is measured (tasks done, task size, your own number, a checklist); the project bar shows what each milestone added. Tasks gain an optional Size. See docs/4-systems/roadmap.md. Seen in Chromium at 360, 390 and 1440 wide.

- 2026-11-12: all 11 steps of "tabs that follow the flow" built (#249 to #259, all labelled needs review); QA page docs/plans/flow-build-qa.html, test copy docs/generated/flow-qa/seed.html; waiting on Eden's QA and the pull request branch choice.
- 2026-11-12: QA failed (too busy). Step-by-step proposal docs/plans/friction-steps.html sent for approval.

## 2026-11-12, later: jot choice made, on the mock-up only

Eden picked the "+ Jot" button for the step-by-step proposal, placed in the header on every screen. I misread that as approval to build it and started a builder; Eden said it was meant for the mock-up only, so the build was stopped before anything was merged (issue #260 is on hold). The proposal page and drawings now show + Jot in the header. Waiting on Eden's review of the rest of the design and the two remaining choices.

## 2026-11-12, later still: every control drawn as a real desk object

Eden asked that nothing in the prototype be a plain button or plain text, and that labels use the carousel. prototype.html now draws each kind of control as one desk object (its "Every control is a real object" section lists all 27), and labels and kinds of work are index-card carousels like the project folders. The checks still pass: 83 screens, no broken taps, nothing cut off, all 125 actions mapped. Waiting on Eden's review.

## 2026-11-12: step by step, small print removed

- Eden asked for all small text, captions and explanations to go, and for no screen to be longer than a phone.
- Every screen in docs/generated/friction-steps/prototype.html now has only its question and its objects. There are 82 screens; r14 was folded away.
- shoot-prototype.cjs now fails on own text under 13px and on any screen taller than 660px. The last run passed: 82 screens, nothing cut off, nothing taller than a phone, no small text.
- check-feature-map.cjs still passes: all 125 app actions are mapped.
- docs/plans/friction-steps.json was rewritten to match. It still waits on Eden's sign-off. No app code was changed.

## 2026-11-12: Projects becomes its own tab

- Eden asked for the first half of Roadmap (all projects) to become a sixth tab, with nothing else changed.
- In the prototype, Projects sits between Organize and Roadmap. It holds the project list, Sort by, My order and the four New project steps. Roadmap now opens on one project. '+ New project' left the Roadmap ⋯ drawer.
- The tab bar was tightened so all six labels fit at 13px. shoot-prototype.cjs now also fails if the tab bar or any tab overflows sideways. The last run passed: 82 screens, no problems. check-feature-map.cjs still passes.
- docs/generated/friction-steps/make-tabs-picture.cjs draws p-tabs.png, a before-and-after of the split. The proposal page has a new row, New, that shows it.

## 2026-11-12: step-by-step design approved, build plan written

- Eden approved: "Design approved: step by step 11 2*". Choice 2 was their own answer: Tidy up selects one task or many, like GitHub issues. The prototype's t1 to t4 now show tick lists. Recorded in docs/6-decisions/Decisions.md.
- Build plan: parent #261 with eleven steps, #262 to #272, built in order on claude/project-thread-gryib9. #260 stays open; #263 takes it in.

## 2026-11-13: the whole build checked after #272

- Three real faults found by the checks and fixed:
  - The "Filed ✓" slip covered the Sort stamp and took its taps. A slip now lets taps through except on its own buttons, and sits higher on Sort and Focus (`app/css/app.css`, end).
  - Typing a date like "15 dec" in Task details lost every letter after the first: the box shared a class with the label search, which repainted and moved the cursor (`app/js/app.js`, the `.sort-find` input handler).
  - Seven or more projects pushed the Projects page past a phone screen. The list now scrolls inside its own box, shorter still while a slip shows.
- Checks brought up to the new screens (no assertion dropped): the computer-layout check expects one wallet per Focus question, the milestone check waits for the cursor before typing, the priority check no longer presses a "Use" stamp that a typed date skips, and the Projects check answers `/gists` and lets the app's Google Fonts stylesheet through.
- Still failing, left for Eden: in the dyslexia-friendly writing a long Focus title takes 5 lines against 3 in handwriting (`check-note-faces-browser.mjs`). Making it fit means shrinking that font to about 15px.

## 2026-11-13: step by step passed QA, pull request #273

- Eden passed QA and picked option 1 on all three choices (see docs/6-decisions/Decisions.md). Pull request #273 from AjsAgent/step-by-step into main.
- The churn guard (scripts/guard-file-churn.mjs) flagged six files the redesign rewrote on purpose: the in-tray view, render.js, task-details.js, their two tests and the add-row check. The commit that logs this carries one File-Rewrite-Ack line per file.

## Storage full on Eden's phone

Eden's phone showed "Couldn't save to this browser's storage (QuotaExceededError)". Cause: up to five full backup copies
share the ~5 MB browser storage with the live save (`app/js/state.js:104`), so the live save is what fails (`state.js:264`).
A regression test in `app/js/storage-safety.test.mjs` fails on the current code (19 of 20 pass). The fix (drop old backups
oldest-first until the live save fits) is written but blocked by the QA-stage edit lock until Eden types "skip design".
Eden typed "skip design"; the fix is applied (`writeLiveSave`, `app/js/state.js`). 20 of 20 storage tests and 339 of 339 unit tests pass.
It reaches the phone once it is on main (deploy.yml publishes main; the service worker is network-first).
Eden asked for the data itself to be smaller too, and chose both options. The live save is now lz-string
compressed (2,420 characters instead of 14,288 for 150 tasks in `scripts/check-storage-browser.mjs`), and the backups
moved to IndexedDB, with the old localStorage backups moved across on first open. 339 of 339 unit tests and every
check-*.mjs browser check pass. The eight shoot-*.mjs screenshot scripts time out the same way on a clean main.

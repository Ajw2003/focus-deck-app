# Today list

Approval: Eden typed "Design approved: Today 1A 2A 3A 4A" on 2026-11-30. Design: `docs/plans/today-list.html`.

## What it owns

One plain, numbered list of what Eden means to do today, on the **☑ Today** tab. It is the first tab,
and the app opens on it. A task is added by typing and pressing Enter; it is finished by ticking its box.
Nothing needs setting up. **＋ Bring in from projects** is optional and adds an existing project task.

## Status

All three steps are built: #291 (data), #292 (the tab), #293 (the sheet). On a computer the sheet is centred on the main
column, `--main-mid`, set in `updateTopbarHeightVar` (`app/js/app.js`). Code: `app/js/today.js`,
`app/js/today-view.js`, the Today mutations in `app/js/mutations.js`. Check: `scripts/check-today-browser.mjs`;
screenshots `docs/generated/today-list/`.

## How it works

- **Data.** `state.today` is a list of records, `{ id, text, taskId, done, day, createdAt, updatedAt }`
  (`app/js/state.js`, default `[]`). `day` is the local date, `YYYY-MM-DD`. It is merged between
  devices exactly like `state.inbox`, per record by `updatedAt` (`app/js/merge.js`, `RECORD_KINDS`).
- **Typed tasks** have `taskId: null` and a `text`. They never become project tasks, so Focus, Sort and
  the Roadmap never see them.
- **Brought-in tasks** have a `taskId` and no copied title: the row shows the project task's current
  title and the project's name as a chip. Ticking one calls the existing `setTaskStatus(taskId, 'done')`
  (`app/js/mutations.js:170`), which marks it done in its project and closes a linked GitHub issue
  (choice 2A). Unticking calls `undoDone`. If the project task is deleted, its row goes.
- **Order.** Rows show in the order they were added. A ticked row stays where it is, crossed out
  (choice 4A).
- **Midnight.** The first time the app draws on a new day, rows from an earlier day that are ticked
  are removed, and unticked rows get today's `day` and stay at the top in the same order (choice 3A).
  A brought-in row whose project task was finished elsewhere counts as ticked.
- **The sheet.** "Bring in from projects" lists open project tasks not already on Today, ordered by
  `pickOrder` (`app/js/pick-order.js:34`), so tasks due today come first. Tapping one adds it.
- **The tab.** `today` is added first to `SCREENS` and `renderRail` (`app/js/render.js:44`). On every
  launch the app opens on Today; switching tabs inside a visit is unchanged (decision logged
  2026-11-30: "the app opens on it" read as every launch, not only the first).

## Left out on purpose

Times, priorities, labels, reminders and reordering. Reordering is the first to add if Eden asks.

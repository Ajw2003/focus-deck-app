// The Today tab (#292): a date heading, an add box, and the numbered list of today's rows with a big tick box each.
// Rows come from todayRows (js/today.js); ticks and adds are handled in js/app.js. See docs/4-systems/today-list.md
import { esc } from './state.js';
import { todayRows, bringable } from './today.js';
import { reasonOf } from './pick-order.js';
import { dueDates } from './pick-bits.js';
// from './today.js';
import { board } from './tidy-view.js';

export function renderToday(st, ui, now = new Date()) {
  const rows = todayRows(st);
  const items = rows.map((x, i) => '<li class="td-row' + (x.done ? ' is-done' : '') + '"><span class="td-n" aria-hidden="true">' + (i + 1) + '</span>'
    + '<input type="checkbox" class="td-tick" data-today="' + esc(x.row.id) + '" aria-label="' + esc(x.title) + '"' + (x.done ? ' checked' : '') + '>'
    + '<span class="td-title">' + esc(x.title) + '</span>'
    + (x.project ? '<span class="td-chip" style="--proj-color:' + esc(x.project.color || 'var(--accent)') + '">' + esc(x.project.name) + '</span>' : '') + '</li>').join('');
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  return '<div class="org">' + board('Today', '<p class="td-date">' + esc(date) + '</p>'
    + '<form class="td-add" data-action="today-add"><input type="text" id="today-input" name="text" autocomplete="off" placeholder="Add a task for today…" aria-label="Add a task for today" value="' + esc(ui.todayDraft || '') + '">'
    + '<button type="submit" class="dk-btn">Add</button></form>'
    + (rows.length ? '<ol class="td-list">' + items + '</ol>' : '<p class="td-none">Nothing for today yet. Type a task above.</p>')) + '</div>';
}

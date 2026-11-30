// The Today tab (#292): a date heading, an add box, and the numbered list of today's rows with a big tick box each.
// Rows come from todayRows (js/today.js); ticks and adds are handled in js/app.js. See docs/4-systems/today-list.md
import { esc } from './state.js';
import { todayRows, bringable } from './today.js';
import { reasonOf } from './pick-order.js';
import { dueDates } from './pick-bits.js';
import { board } from './tidy-view.js';

export function renderToday(st, ui, now = new Date()) {
  const rows = todayRows(st);
  const items = rows.map((x, i) => '<li class="td-row' + (x.done ? ' is-done' : '') + '"><span class="td-n" aria-hidden="true">' + (i + 1) + '</span>'
    + '<input type="checkbox" class="td-tick" data-today="' + esc(x.row.id) + '" aria-label="' + esc(x.title) + '"' + (x.done ? ' checked' : '') + '>'
    + '<span class="td-title">' + esc(x.title) + '</span>'
    + (x.project ? '<span class="td-chip" style="--proj-color:' + esc(x.project.color || 'var(--accent)') + '">' + esc(x.project.name) + '</span>' : '') + '</li>').join('');
  const today = dueDates().today;
  const offer = ui.todayBring ? bringable(st, today) : [];
  const sheet = ui.todayBring ? '<div class="vs-backdrop" data-action="today-bring"></div><div class="vs-pop dk-sheet" role="dialog" aria-modal="true" aria-label="Bring in from projects">'
    + '<div class="vs-pop-head"><b>Bring in from projects</b><button type="button" class="vs-x" data-action="today-bring" aria-label="Close">×</button></div><div class="vs-pop-body">'
    + (offer.length ? offer.map(({ t, p }) => { const r = reasonOf(t, st, today); const due = r === 'Overdue' || r === 'Due today';
      return '<button type="button" class="dk-choice td-offer" data-action="today-bring-task" data-id="' + esc(t.id) + '"><span class="vs-name">' + esc(t.title) + '</span>'
        + (due ? '<small class="td-due">' + (r === 'Overdue' ? 'overdue' : 'due today') + '</small>' : '')
        + '<span class="td-chip" style="--proj-color:' + esc(p.color || 'var(--accent)') + '">' + esc(p.name) + '</span></button>'; }).join('')
      : '<p class="td-none">Every open project task is already on Today.</p>')
    + '<button type="button" class="dk-back" data-action="today-bring">Close</button></div></div>' : '';
  const bring = st.projects.length ? '<button type="button" class="td-bring" data-action="today-bring" aria-expanded="' + !!ui.todayBring + '">＋ Bring in from projects</button>' + sheet : '';
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  return '<div class="org">' + board('Today', '<p class="td-date">' + esc(date) + '</p>'
    + '<form class="td-add" data-action="today-add"><input type="text" id="today-input" name="text" autocomplete="off" placeholder="Add a task for today…" aria-label="Add a task for today" value="' + esc(ui.todayDraft || '') + '">'
    + '<button type="submit" class="dk-btn">Add</button></form>'
    + (rows.length ? '<ol class="td-list">' + items + '</ol>' : '<p class="td-none">Nothing for today yet. Type a task above.</p>') + bring) + '</div>';
}

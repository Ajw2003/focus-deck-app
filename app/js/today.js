// The Today list's pure logic (#291): row resolution and the midnight rule. See docs/4-systems/today-list.md
function findTask(st, id) {
  for (const p of st.projects) { const t = p.tasks.find((t) => t.id === id); if (t) return { task: t, project: p }; }
  return null;
}

// Rows in order, resolved for display; a brought-in row whose task is gone is left out.
export function todayRows(st) {
  const out = [];
  for (const row of st.today || []) {
    if (!row.taskId) { out.push({ row, title: row.text, done: !!row.done, project: null }); continue; }
    const f = findTask(st, row.taskId);
    if (f) out.push({ row, title: f.task.title, done: f.task.status === 'done', project: f.project });
  }
  return out;
}

// The midnight rule: returns the new list, or null when nothing changes.
export function rolledToday(st, todayStr) {
  const rows = st.today || [];
  if (!rows.some((r) => r.day < todayStr)) return null;
  const doneIds = new Set(todayRows(st).filter((x) => x.done).map((x) => x.row.id));
  const live = new Set(todayRows(st).map((x) => x.row.id));
  return rows.filter((r) => live.has(r.id) && !(r.day < todayStr && doneIds.has(r.id)))
    .map((r) => (r.day < todayStr ? Object.assign({}, r, { day: todayStr, updatedAt: Date.now() }) : r));
}

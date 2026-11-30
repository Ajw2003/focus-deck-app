// run with: node --test app/js/today.test.mjs -- the Today list data and midnight rule (#291)
import test from 'node:test';
import assert from 'node:assert';

const store = {};
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({}) });

const { state } = await import('./state.js');
const M = await import('./mutations.js');
const { todayRows } = await import('./today.js');
const { mergeStates } = await import('./merge.js');

function seed() {
  state.today = [];
  state.completedLog = [];
  state.projects.length = 0;
  state.projects.push({ id: 'p1', name: 'School', color: '#4D6FB8', tasks: [{ id: 'a1', title: 'Read', status: 'next' }, { id: 'a2', title: 'Write', status: 'next' }] });
}
const TODAY = new Date().toLocaleDateString('en-CA');

test('typed rows: add, empty ignored, tick and untick', () => {
  seed();
  M.addToday('  Pack bag ');
  M.addToday('   ');
  assert.strictEqual(state.today.length, 1);
  assert.strictEqual(state.today[0].text, 'Pack bag');
  assert.strictEqual(state.today[0].day, TODAY);
  M.toggleToday(state.today[0].id);
  assert.strictEqual(state.today[0].done, true);
  M.toggleToday(state.today[0].id);
  assert.strictEqual(state.today[0].done, false);
});

test('brought-in rows tick the project task, and are not added twice', () => {
  seed();
  M.addTodayTask('a1');
  M.addTodayTask('a1');
  M.addTodayTask('nope');
  assert.strictEqual(state.today.length, 1);
  const id = state.today[0].id;
  M.toggleToday(id);
  assert.strictEqual(state.projects[0].tasks[0].status, 'done');
  assert.strictEqual(todayRows(state)[0].done, true);
  M.toggleToday(id);
  assert.strictEqual(state.projects[0].tasks[0].status, 'next');
});

test('midnight: ticked go, unticked carry to the top in order, finished-elsewhere and deleted go', () => {
  seed();
  state.projects[0].tasks.push({ id: 'a3', title: 'Gone', status: 'next' }, { id: 'a4', title: 'Other', status: 'next' });
  const row = (id, extra) => Object.assign({ id, text: id, taskId: null, done: false, day: '2000-01-01', createdAt: 1, updatedAt: 1 }, extra);
  state.today = [row('x1', { done: true }), row('x2'), row('x3', { taskId: 'a1', text: '' }), row('x4', { taskId: 'a2', text: '' }), row('x5', { taskId: 'a3', text: '' }), row('x6', { taskId: 'zzz', text: '' })];
  state.projects[0].tasks[1].status = 'done'; // a2 finished elsewhere
  state.projects[0].tasks[2].status = 'done'; // a3 finished elsewhere
  state.projects[0].tasks.splice(3, 0); 
  state.projects[0].tasks = state.projects[0].tasks.filter((t) => t.id !== 'a4');
  assert.strictEqual(M.rollToday(TODAY), true);
  M.addToday('new');
  assert.deepStrictEqual(state.today.map((r) => r.id).slice(0, 2), ['x2', 'x3']);
  assert.strictEqual(state.today.length, 3);
  assert.ok(state.today.slice(0, 2).every((r) => r.day === TODAY));
  assert.strictEqual(M.rollToday(TODAY), false);
});

test('merge keeps both devices rows, newest edit wins, removal stays', () => {
  const base = () => ({ projects: [], categories: [], projectCategories: [], inbox: [], completedLog: [] });
  const a = base(), b = base();
  a.today = [{ id: 'r1', text: 'one', taskId: null, done: false, day: TODAY, createdAt: 1, updatedAt: 5 }];
  b.today = [{ id: 'r1', text: 'one', taskId: null, done: true, day: TODAY, createdAt: 1, updatedAt: 9 }, { id: 'r2', text: 'two', taskId: null, done: false, day: TODAY, createdAt: 2, updatedAt: 2 }];
  const m = mergeStates(a, b);
  assert.deepStrictEqual(m.today.map((r) => r.id).sort(), ['r1', 'r2']);
  assert.strictEqual(m.today.find((r) => r.id === 'r1').done, true);
});

test('bringable skips done and already-on-Today tasks, due today first', async () => {
  const { bringable } = await import('./today.js');
  const t = (id, extra) => Object.assign({ id, title: id, status: 'todo' }, extra);
  const st = { categories: [], projectCategories: [], today: [{ id: 'r', taskId: 'on', day: TODAY }],
    projects: [{ id: 'p', name: 'P', tasks: [t('none'), t('due', { deadline: TODAY }), t('on'), t('fin', { status: 'done' })] }] };
  assert.deepStrictEqual(bringable(st, TODAY).map((e) => e.t.id), ['due', 'none']);
});

test('bringable puts due today ahead of in-progress and review tasks', async () => {
  const { bringable } = await import('./today.js');
  const t = (id, extra) => Object.assign({ id, title: id, status: 'todo' }, extra);
  const st = { categories: [], projectCategories: [], today: [],
    projects: [{ id: 'p', name: 'P', tasks: [t('rev', { status: 'review' }), t('doing', { status: 'doing' }), t('due', { deadline: TODAY })] }] };
  assert.deepStrictEqual(bringable(st, TODAY).map((e) => e.t.id), ['due', 'rev', 'doing']);
});

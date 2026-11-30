// focus-deck-app/js/state.js
import { mergeStates, stampChanges } from './merge.js';
import { ensureSortOrder } from './project-filter.js';
import { ensureTaskSortOrder } from './task-move.js';
import { dueStage, DEFAULT_DUE_DEFAULTS } from './due-stage.js';
import { DEFAULT_CHOOSING_MODE, normalizeChoosingMode } from './wallet.js';
import { DEFAULT_NOTE_FACE, normalizeNoteFace } from './note-face.js';
import { defaultComfort, normalizeComfort, getOverdue } from './comfort.js';
import { normalizeCategoryFilter } from './category-filter.js';
import { ICON_DUE_RED } from './icons.js';
import { DEFAULT_AREAS, migrateAreas, kindsOfWork, inView } from './areas.js';
import LZString from './vendor/lz-string.js';

// Priority, most urgent first. githubLabel is the label Focus Deck writes; color is its GitHub hex.
export const PRIORITY_ORDER = ['urgent', 'high', 'medium', 'low'];
export const PRIORITY = {
  urgent: { label: 'Urgent', githubLabel: 'priority: urgent', color: 'b60205' },
  high: { label: 'High', githubLabel: 'priority: high', color: 'd93f0b' },
  medium: { label: 'Medium', githubLabel: 'priority: medium', color: 'fbca04' },
  low: { label: 'Low', githubLabel: 'priority: low', color: '0e8a16' },
};

// doc-ref 7f3a docs/4-systems/local-storage.md
// These key names are part of the user's data: renaming one without a migration that reads the
// old key first orphans everything stored under it.
export const STORAGE_KEY = 'focusdeck-state-v1';
export const GIST_ID_KEY = 'focusdeck-gist-id';
export const BACKUPS_KEY = 'focusdeck-state-backups';
// A copy of noteFace.face, so the inline script in index.html can set the font before the
// compressed save is decoded.
export const NOTE_FACE_KEY = 'focusdeck-note-face';
const MAX_BACKUPS = 5;

// The live save is lz-string compressed behind this marker. Anything without it is read as plain
// JSON, which is how every save before 2026-11-30 (and every test seed) is stored.
const COMPRESSED = 'lz1:';
const encodeSave = (text) => COMPRESSED + LZString.compressToUTF16(text);
export function decodeSave(raw) {
  if (typeof raw !== 'string' || !raw.startsWith(COMPRESSED)) return raw;
  return LZString.decompressFromUTF16(raw.slice(COMPRESSED.length)) || raw; // undecodable stays as-is, so it is reported and backed up
}

function defaultState() {
  return {
    projects: [],
    inbox: [],
    today: [],
    focus: null,
    completedLog: [],
    excludedRepos: [],
    pinnedRepos: [],
    excludedIssues: [], // "owner/repo#123" entries for issues explicitly unlinked — keeps repo sync from re-creating them
    deletedTaskIds: {}, // taskId -> deletion timestamp; stops a stale remote copy from resurrecting a deleted task
    categories: [
      { id: 'cat_bug', name: 'Bug', color: 'hsl(4 70% 55%)' },
      { id: 'cat_feature', name: 'Feature', color: 'hsl(150 55% 40%)' },
      { id: 'cat_chore', name: 'Chore', color: 'hsl(210 15% 55%)' },
    ],
    projectCategories: DEFAULT_AREAS.map((a) => Object.assign({}, a)), // Areas (docs/4-systems/areas.md)
    areasMigrated: true, // a fresh user already has the defaults
    githubSync: { user: null, lastSyncedAt: null },
    gistId: null,
    // Settings > Due dates: the percentage cut-offs for the stage colours. updatedAt is its own
    // stamp (this is not a record in a list), used by mergeStates: newest wins.
    dueDefaults: Object.assign({}, DEFAULT_DUE_DEFAULTS, { updatedAt: 0 }),
    // Settings > Choosing a card: how the focus wallets pick (tap / twice). Stamped like dueDefaults.
    choosingMode: { mode: DEFAULT_CHOOSING_MODE, updatedAt: 0 },
    // Settings > Note writing: the face for writing on paper notes (hand / print / dyslexic). Stamped likewise.
    noteFace: { face: DEFAULT_NOTE_FACE, updatedAt: 0 },
    // Settings > Comfort (#203): five values, each { value, updatedAt } with its own stamp.
    comfort: defaultComfort(),
    // Settings > Category choices (#133): offer only a project's own categories when sorting. Stamped likewise.
    categoryFilter: normalizeCategoryFilter(null),
  };
}

// Set when loading or saving hit a problem the user needs to know about (unreadable saved data,
// storage full). app.js surfaces it; nothing here clears it.
export let storageProblem = null;

// The saveId of the copy this page last read or wrote. If storage holds a different one when we
// save, another tab/window (or this page restored from the back-forward cache) wrote in between,
// and a blind write would roll its changes back — see saveStateLocal.
let lastSaveId = null;

// A plain copy of what this page last loaded or saved. saveStateLocal diffs against it to
// timestamp every changed record (see stampChanges in merge.js), so each edit wins the next merge.
let lastSaved = null;
const snapshot = (st) => JSON.parse(serializeState(st));

function readRaw(key) {
  if (typeof localStorage === 'undefined') return null; // Node tests that don't mock it
  try { return localStorage.getItem(key); } catch (e) { console.error('localStorage read failed:', e); return null; }
}

function parseSaved(raw) {
  if (raw == null) return null;
  try {
    const parsed = JSON.parse(decodeSave(raw));
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed.projects)) return parsed;
  } catch (e) { /* unreadable — caller decides */ }
  return null;
}

function contentSize(st) {
  if (!st) return 0;
  const tasks = (st.projects || []).reduce((n, p) => n + ((p && p.tasks) || []).length, 0);
  return (st.projects || []).length + tasks + (st.inbox || []).length + (st.gistId ? 1 : 0);
}

// Backups live in IndexedDB, which has far more room than localStorage, so they never crowd out
// the live save. Without IndexedDB (Node tests, some private modes) they stay in BACKUPS_KEY.
const hasIndexedDb = typeof indexedDB !== 'undefined';

function readLocalBackups() {
  try { return JSON.parse(readRaw(BACKUPS_KEY)) || []; } catch (e) { return []; }
}

let backupDbPromise = null;
function backupDb() {
  backupDbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('focusdeck', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).then(async (db) => {
    // One-time move of the old localStorage backups; the key is removed only once IndexedDB has them.
    const legacy = readLocalBackups();
    if (legacy.length) {
      await backupList(db, (list) => [...list, ...legacy].sort((a, b) => b.at - a.at)
        .filter((b, i, all) => all.findIndex((o) => o.raw === b.raw) === i).slice(0, MAX_BACKUPS));
      localStorage.removeItem(BACKUPS_KEY);
    }
    return db;
  });
  return backupDbPromise;
}

// Reads the backup list, or replaces it with update(list), inside one transaction so two backups
// started at once can't drop each other.
function backupList(db, update) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', update ? 'readwrite' : 'readonly');
    const store = tx.objectStore('kv');
    let list;
    const get = store.get('backups');
    get.onsuccess = () => {
      list = get.result || [];
      if (update) { list = update(list); store.put(list, 'backups'); }
    };
    tx.oncomplete = () => resolve(list);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

// Newest first. Resolves [] rather than rejecting when the backups can't be read.
export function readBackups() {
  if (!hasIndexedDb) return Promise.resolve(readLocalBackups());
  return backupDb().then((db) => backupList(db)).catch((e) => { console.error('Could not read Focus Deck backups:', e); return []; });
}

// Copies a raw saved value aside before anything replaces it. Never rejects: a failed backup is
// logged, and the caller still gets to decide whether to proceed. Without IndexedDB the write is
// done before this returns.
export function backupRaw(raw, reason) {
  if (raw == null || raw === '') return Promise.resolve();
  const add = (list) => [{ at: Date.now(), reason, raw }, ...list.filter((b) => b.raw !== raw)].slice(0, MAX_BACKUPS);
  const failed = (e) => console.error('Could not back up Focus Deck data (' + reason + '):', e);
  if (!hasIndexedDb) {
    try { localStorage.setItem(BACKUPS_KEY, JSON.stringify(add(readLocalBackups()))); } catch (e) { failed(e); }
    return Promise.resolve();
  }
  return backupDb().then((db) => backupList(db, add)).then(() => {}, failed);
}

// Only these two functions ever change the stored Gist ID. Everything else that sees a missing
// gistId restores it from GIST_ID_KEY instead of saving the gap.
export function setGistId(id) {
  id = String(id || '').trim();
  if (!id) return;
  try { localStorage.setItem(GIST_ID_KEY, id); } catch (e) { console.error('Could not save Gist ID:', e); }
  state.gistId = id;
  saveStateLocal(state);
}

export function disconnectGist() {
  try { localStorage.removeItem(GIST_ID_KEY); } catch (e) { console.error('Could not clear Gist ID:', e); }
  state.gistId = null;
  saveStateLocal(state, { allowGistDisconnect: true });
}

function withDefaults(parsed) {
  const d = defaultState();
  const out = Object.assign(d, parsed, {
    projects: parsed.projects || d.projects,
    categories: parsed.categories || d.categories,
    projectCategories: parsed.projectCategories || d.projectCategories,
    deletedTaskIds: parsed.deletedTaskIds || d.deletedTaskIds,
    inbox: Array.isArray(parsed.inbox) ? parsed.inbox : d.inbox,
    today: Array.isArray(parsed.today) ? parsed.today : d.today,
    completedLog: Array.isArray(parsed.completedLog) ? parsed.completedLog : d.completedLog,
    excludedRepos: Array.isArray(parsed.excludedRepos) ? parsed.excludedRepos : d.excludedRepos,
    pinnedRepos: Array.isArray(parsed.pinnedRepos) ? parsed.pinnedRepos : d.pinnedRepos,
    excludedIssues: Array.isArray(parsed.excludedIssues) ? parsed.excludedIssues : d.excludedIssues,
    dueDefaults: parsed.dueDefaults && typeof parsed.dueDefaults === 'object' ? Object.assign({}, d.dueDefaults, parsed.dueDefaults) : d.dueDefaults,
    choosingMode: parsed.choosingMode && typeof parsed.choosingMode === 'object'
      ? { mode: normalizeChoosingMode(parsed.choosingMode.mode), updatedAt: Number(parsed.choosingMode.updatedAt) || 0 }
      : d.choosingMode,
    noteFace: parsed.noteFace && typeof parsed.noteFace === 'object'
      ? { face: normalizeNoteFace(parsed.noteFace.face), updatedAt: Number(parsed.noteFace.updatedAt) || 0 }
      : d.noteFace,
    comfort: normalizeComfort(parsed.comfort),
    categoryFilter: normalizeCategoryFilter(parsed.categoryFilter),
  });
  // saved data from before Areas: its areas are kept, the missing defaults are added once
  if (parsed.areasMigrated !== true) { out.areasMigrated = false; migrateAreas(out); }
  return out;
}

// Repairs shapes older code saved by mistake, so the data they carried is used instead of being
// silently ignored: a category object stored where its id belongs, and categories saved without a
// color (the nextHue function was passed as the color and dropped by JSON.stringify).
function repairLoaded(st) {
  const fixRef = (holder) => {
    if (holder && holder.categoryId && typeof holder.categoryId === 'object') holder.categoryId = holder.categoryId.id || null;
  };
  st.projects.forEach((p) => { fixRef(p); (p.tasks || []).forEach(fixRef); });
  normalizeTaskCategories(st);
  dropEnergyFields(st);
  ensureSortOrder(st.projects); // saves from before PR 9 have no sortOrder: number them in stored order
  ensureTaskSortOrder(st.projects); // ...and tasks from before PR 11, per project
  ensureDueSetAt(st); // tasks whose deadline predates dueSetAt (#106): their span starts now, so they can still turn yellow and red
  [st.categories, st.projectCategories].forEach((list, listIdx) => (list || []).forEach((c, i) => {
    if (typeof c.color !== 'string' || !c.color) c.color = 'hsl(' + Math.round(((i + listIdx * 7) * 137.508) % 360) + ' var(--proj-sat) var(--proj-light))';
  }));
  return st;
}

// A task saved with a deadline before dueSetAt existed has no span start. Without one its stage
// would stay white until overdue, so give it "now": a task due in 2 days then turns yellow and red
// on the 2-day schedule from here. Already-stamped tasks are never touched.
export function ensureDueSetAt(st) {
  const now = Date.now();
  (st.projects || []).forEach((p) => (p.tasks || []).forEach((t) => {
    if (t.deadline && typeof t.dueSetAt !== 'number') t.dueSetAt = now;
  }));
}

// A task carries a list of category ids, one per GitHub label. Saves from before that (and from a
// device still running an older version) have a single categoryId: fold it into the list.
export function normalizeTaskCategories(st) {
  (st.projects || []).forEach((p) => (p.tasks || []).forEach((t) => {
    if (!Array.isArray(t.categoryIds)) t.categoryIds = [];
    if (t.categoryId && !t.categoryIds.includes(t.categoryId)) t.categoryIds.push(t.categoryId);
    delete t.categoryId;
  }));
}

// The energy system was deleted on 2026-09-26 (see docs/6-decisions/Decisions.md); a save from
// before that (or a device still running an older version) may still carry these fields on a
// task. They're simply dropped on load rather than migrated into anything.
function dropEnergyFields(st) {
  (st.projects || []).forEach((p) => (p.tasks || []).forEach((t) => { delete t.energy; delete t.energyAuto; }));
}

// While an unreadable save is being recovered from the backups, saves are refused so the defaults
// shown meanwhile can't land on top. `recovery` resolves true when a backup was restored.
let savesBlocked = false;
export let recovery = Promise.resolve(false);

async function recoverFromBackups() {
  const backup = (await readBackups()).find((b) => { const p = parseSaved(b.raw); return p && contentSize(p) > 0; });
  savesBlocked = false;
  if (!backup) {
    storageProblem = 'Your saved data couldn’t be read. It was kept as a backup, not deleted.';
    return false;
  }
  try { writeLiveSave(backup.raw); } catch (e) {
    storageProblem = 'Your saved data couldn’t be read, and the backup couldn’t be restored (' + (e && e.name) + '). It is still kept as a backup.';
    console.error(storageProblem, e);
    return false;
  }
  storageProblem = 'Your saved data couldn’t be read, so Focus Deck restored the most recent backup.';
  reloadStateFromStorage();
  return true;
}

// Never returns defaults over data it couldn't read without first copying that data aside and
// trying the backups — an unreadable save is a problem to report, not an empty deck.
export function loadState() {
  const raw = readRaw(STORAGE_KEY);
  const parsed = parseSaved(raw);
  if (raw != null && !parsed) {
    savesBlocked = true;
    storageProblem = 'Your saved data couldn’t be read. Focus Deck is checking its backups.';
    console.error(storageProblem, 'Raw value starts with:', String(raw).slice(0, 80));
    recovery = backupRaw(raw, 'unreadable on load').then(recoverFromBackups);
  }
  // One known-good snapshot per page load, so a later corruption always has something local to
  // fall back to even if no shrinking save happened in between.
  if (parsed && raw != null && contentSize(parsed) > 0) backupRaw(raw, 'last good copy at load');
  const loaded = parsed ? repairLoaded(withDefaults(parsed)) : defaultState();

  const storedGistId = readRaw(GIST_ID_KEY);
  if (!loaded.gistId && storedGistId) loaded.gistId = storedGistId;
  if (loaded.gistId && !storedGistId) {
    try { localStorage.setItem(GIST_ID_KEY, loaded.gistId); } catch (e) { /* retried on next save */ }
  }
  return loaded;
}

// Drops runtime-only fields (anything starting with "_", e.g. the UI object app.js hangs on
// state) so they never reach localStorage or the Gist.
export function serializeState(st) {
  return JSON.stringify(st, (key, value) => (key.startsWith('_') ? undefined : value));
}

function newSaveId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

// The live save outranks the backups: when storage is full, drop any backups still in
// localStorage oldest-first until the live copy fits. Only a quota error that survives an empty
// backup list reaches the caller.
function writeLiveSave(text) {
  for (;;) {
    try { localStorage.setItem(STORAGE_KEY, text); return; } catch (e) {
      const backups = readLocalBackups();
      if (e?.name !== 'QuotaExceededError' || !backups.length) throw e;
      backups.pop();
      console.warn('Storage full: dropped the oldest Focus Deck backup to make room for the live save.');
      if (backups.length) localStorage.setItem(BACKUPS_KEY, JSON.stringify(backups));
      else localStorage.removeItem(BACKUPS_KEY);
    }
  }
}

// Returns true when the write landed. `opts.allowGistDisconnect` is only for disconnectGist().
export function saveStateLocal(st, opts = {}) {
  if (!st || typeof st !== 'object' || !Array.isArray(st.projects)) {
    // Fail loudly: this is the exact shape of the bug that wrote "undefined" over everything.
    throw new Error('saveStateLocal needs the state object; refusing to overwrite saved data with ' + String(st));
  }
  if (savesBlocked) return false;

  if (!st.gistId && !opts.allowGistDisconnect) {
    const storedGistId = readRaw(GIST_ID_KEY);
    if (storedGistId) st.gistId = storedGistId;
  }

  stampChanges(st, lastSaved);

  const storedRaw = readRaw(STORAGE_KEY);
  const stored = parseSaved(storedRaw);
  if (stored && stored.saveId && stored.saveId !== lastSaveId && stored.saveId !== st.saveId) {
    // Someone else saved since we last looked: fold their copy in rather than roll it back.
    const merged = mergeStates(st, stored);
    Object.keys(merged).forEach((k) => { if (!k.startsWith('_')) st[k] = merged[k]; });
  }
  if (storedRaw != null && (!stored || contentSize(stored) > contentSize(st))) {
    backupRaw(storedRaw, stored ? 'before a save with less content' : 'unreadable before save');
  }

  st.saveId = newSaveId();
  try {
    writeLiveSave(encodeSave(serializeState(st)));
    lastSaveId = st.saveId;
    lastSaved = snapshot(st);
    if (st.gistId) localStorage.setItem(GIST_ID_KEY, st.gistId);
    if (st.noteFace) localStorage.setItem(NOTE_FACE_KEY, st.noteFace.face);
    return true;
  } catch (e) {
    storageProblem = 'Couldn’t save to this browser’s storage (' + (e && e.name) + '). Recent changes may not survive a reload.';
    console.error(storageProblem, e);
    return false;
  }
}

export const state = loadState();
lastSaveId = state.saveId || null;
lastSaved = snapshot(state);

// Browser checks run in the page and can't import this module; this hands them the decoded save.
if (typeof window !== 'undefined') {
  window.focusDeckSaved = () => parseSaved(readRaw(STORAGE_KEY));
  window.focusDeckBackups = async () => (await readBackups()).map((b) => ({ ...b, raw: decodeSave(b.raw) }));
}

// Replaces the in-memory singleton with what's in storage (keeping runtime "_" fields) and tells
// the page to repaint. Used when another tab saved, or this page came back from the bfcache.
const externalChangeListeners = [];
export function onExternalStateChange(fn) { externalChangeListeners.push(fn); }
export function reloadStateFromStorage() {
  const fresh = loadState();
  Object.keys(state).forEach((k) => { if (!k.startsWith('_')) delete state[k]; });
  Object.assign(state, fresh);
  lastSaveId = state.saveId || null;
  lastSaved = snapshot(state);
  externalChangeListeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY && e.key !== GIST_ID_KEY) return;
    // Another tab removing the data outright is not a reason for this tab to forget its copy too:
    // write ours back instead (and let saveStateLocal restore the Gist ID from state if needed).
    if (e.key === STORAGE_KEY && e.newValue == null) { saveStateLocal(state); return; }
    reloadStateFromStorage();
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) reloadStateFromStorage(); });
}

// Asks the browser not to evict this origin's storage under pressure (and, on Safari, exempts an
// installed home-screen app from the 7-day script-storage cap). Best-effort: resolves false when
// unsupported or declined, never throws.
export async function requestPersistentStorage() {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage || !navigator.storage.persist) return false;
    if (navigator.storage.persisted && await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch (e) { console.warn('storage.persist() failed:', e); return false; }
}

export function uid(prefix) { return prefix + '_' + Math.random().toString(36).slice(2, 9); }

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function findProjectIdForTask(taskId) {
  for (const p of state.projects) if (p.tasks.some((t) => t.id === taskId)) return p.id;
  return null;
}

export function findTaskWithProject(taskId) {
  for (const p of state.projects) {
    const t = p.tasks.find((t) => t.id === taskId);
    if (t) return { task: t, project: p };
  }
  return null;
}

// Stands in for a label id to mean "tasks with no labels" (the focus picker's Unlabelled card).
export const UNLABELLED = '__none__';

// The three kinds from #42, offered first when sorting unlabelled tasks. Each is an ordinary label
// (created on first use, or an existing label with the same name); color is its GitHub hex.
export const TASK_KINDS = [
  { key: 'reminder', label: 'Reminder', desc: 'Something to schedule or remember', color: '#1d76db' },
  { key: 'build', label: 'Build', desc: 'Something new to make', color: '#0e8a16' },
  { key: 'fix', label: 'Fix', desc: 'Something broken, or an existing issue', color: '#d93f0b' },
];

// Open tasks for the focus pick, optionally limited to one label (category id, or UNLABELLED)
// and/or one project.
export function openTasksMatching({ categoryId, projectId, view } = {}) {
  const ids = [];
  const kindIds = new Set(kindsOfWork(state).map((c) => c.id));
  state.projects.forEach((p) => {
    if ((projectId && p.id !== projectId) || !inView(state, view, p)) return;
    p.tasks.forEach((t) => {
      if (t.status === 'done') return;
      const cats = t.categoryIds || [];
      if (categoryId === UNLABELLED ? cats.some((id) => kindIds.has(id)) : (categoryId && !cats.includes(categoryId))) return;
      ids.push(t.id);
    });
  });
  return ids;
}

export function relTime(ts) {
  const diff = Date.now() - ts;
  const min = Math.round(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return min + 'm ago';
  const hr = Math.round(min / 60);
  if (hr < 24) return hr + 'h ago';
  return Math.round(hr / 24) + 'd ago';
}

// Pass the task to get its stage colour (due-white / due-yellow / due-red, docs/4-systems/due-dates.md);
// a project's deadline has no stages, so it is called without one and stays the neutral chip. A done
// task's stage is 'done', which adds no class. The words carry the meaning on their own; red adds an
// icon so colour is never the only signal.
export function deadlineChip(iso, task) {
  const d = new Date(iso + 'T00:00:00');
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((d - startToday) / 86400000);
  const stage = task ? dueStage(task, now.getTime(), state.dueDefaults) : 'done';
  // Tasks past their date (Settings > Comfort): amber "past its date" by default, red "overdue" when chosen.
  const amber = days < 0 && stage === 'red' && getOverdue(state) === 'amber';
  const label = days < 0 ? Math.abs(days) + (amber ? 'd past its date' : 'd overdue') : days === 0 ? 'due today' : 'due in ' + days + 'd';
  const stageClass = stage === 'done' ? '' : amber ? ' due-amber' : ' due-' + stage;
  return '<span class="chip deadline-chip' + stageClass + '">' + (stage === 'red' || amber ? ICON_DUE_RED : '') + label + '</span>';
}

// A thought longer than the jotter used to allow (400 characters) or written over several lines is
// too long for a task title: titles are one-line inputs and GitHub caps issue titles. Filing one keeps
// its first line (cut to 120 characters) as the title and the whole text, untouched, as the notes,
// so nothing written is lost. Shorter one-line thoughts are filed exactly as before.
export const LONG_THOUGHT = 400;
export function splitLongThought(text) {
  const full = String(text || '').trim();
  if (full.length <= LONG_THOUGHT && !full.includes('\n')) return { title: full, notes: '' };
  const first = full.split('\n')[0].trim();
  return { title: first.length > 120 ? first.slice(0, 119).trimEnd() + '…' : first, notes: full };
}

export function shortName(name) { return name.length > 14 ? name.slice(0, 13) + '…' : name; }

// Display-only formatting for a label (task category) name (Q7b): title-cased, with a small set of
// known acronyms capitalized. Never changes the stored name or anything sent to GitHub — call this
// only where a label's name is rendered. Project category names are not labels; leave those alone.
const LABEL_ACRONYMS = {
  ui: 'UI', ux: 'UX', api: 'API', ci: 'CI', cd: 'CD', pr: 'PR', qa: 'QA', seo: 'SEO',
  css: 'CSS', html: 'HTML', js: 'JS', ts: 'TS', pwa: 'PWA', ios: 'iOS', qol: 'QoL',
};
export function formatLabelName(name) {
  if (!name) return name;
  return String(name).split(/([ _-]+)/).map((part) => {
    if (/^[ _-]+$/.test(part)) return part === '_' || part === '-' ? ' ' : part;
    if (!part) return part;
    const known = LABEL_ACRONYMS[part.toLowerCase()];
    if (known) return known;
    // already-mixed-case words (e.g. "GitHub") are kept exactly as written
    if (/[a-z]/.test(part) && /[A-Z]/.test(part)) return part;
    return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
  }).join('');
}

export function nextHue() { return Math.round((state.projects.length * 137.508) % 360); }

// Resolves any category color string (literal hsl(), or one referencing var(--proj-sat)/
// var(--proj-light)) to #rrggbb, for pre-filling <input type="color">. Shared by settings.html
// and app.js.
export function cssColorToHex(cssColor) {
  // already #rrggbb (also lets the DOM-free render tests run); no document -> neutral grey
  if (/^#[0-9a-f]{6}$/i.test(cssColor)) return cssColor.toLowerCase();
  if (typeof document === 'undefined') return '#888888';
  const el = document.createElement('span');
  el.style.color = cssColor;
  document.body.appendChild(el);
  const rgb = getComputedStyle(el).color;
  document.body.removeChild(el);
  const nums = rgb.match(/\d+/g);
  if (!nums) return '#888888';
  return '#' + nums.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
}

// Paths below must stay relative — see docs/4-systems/pwa-shell.md#invariants
// The prefix is this worker's own: the origin is shared (and the retired root worker used
// 'focus-deck-shell-'), so activate may only delete caches that start with it.
const CACHE_PREFIX = 'focus-deck-app-shell-';
const CACHE_NAME = CACHE_PREFIX + 'v35';
const SHELL_ASSETS = [
  './',
  './index.html',
  './css/app.css',
  '../manifest.webmanifest',
  './icons/drawer-192.png',
  './icons/drawer-512.png',
  './icon.svg',
  './settings.html',
  './setup.html',
  './js/state.js',
  './js/vendor/lz-string.js',
  './js/merge.js',
  './js/due-stage.js',
  './js/comfort.js',
  './js/project-filter.js',
  './js/project-drag.js',
  './js/task-move.js',
  './js/board.js',
  './js/review-view.js',
  './js/today-view.js',
  './js/tidy.js',
  './js/today.js',
  './js/tidy-view.js',
  './js/triage.js',
  './js/triage-view.js',
  './js/triage-drag.js',
  './js/roadmap.js',
  './js/roadmap-view.js',
  './js/projects-view.js',
  './js/roadmap-drag.js',
  './js/milestone-steps.js',
  './js/areas.js',
  './js/view-switch.js',
  './js/card-key.js',
  './js/task-details.js',
  './js/move-dialog.js',
  './js/mutations.js',
  './js/sync.js',
  './js/github.js',
  './js/github-sync.js',
  './js/focus-complete.js',
  './js/icons.js',
  './js/wallet.js',
  './js/cabinet.js',
  './js/pick-order.js',
  './js/note-face.js',
  './fonts/opendyslexic-latin-700-normal.woff2',
  './js/in-tray.js',
  './js/task-links.js',
  './js/in-tray-view.js',
  './js/sort-flow.js',
  './js/sort-flow-view.js',
  './js/focus-view.js',
  './js/sort-many-view.js',
  './js/desk-objects.js',
  './js/pick-bits.js',
  './js/onboarding.js',
  './js/pro.js',
  './js/onboarding-view.js',
  './js/key-check.js',
  './js/sync-setup.js',
  './js/setup-checklist.js',
  './js/category-filter.js',
  './js/render.js',
  './js/app.js',
];

const CACHE_INFO_MESSAGE = 'INSTALL_PROMPT_READY';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// GitHub Pages serves every file with max-age=600, so a plain fetch() can be answered from the
// browser's HTTP cache with a file up to 10 minutes stale, and a mix of old and new modules. 'no-cache'
// makes each load check with the server first (a cheap 304 when nothing changed).
// See docs/4-systems/pwa-shell.md#how-it-works
function fetchFresh(req) {
  if (req.mode === 'navigate') {
    // a navigate-mode Request can't be copied with new options, so fetch its URL instead
    return fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then((resp) => (resp.redirected ? Response.redirect(resp.url) : resp));
  }
  return fetch(new Request(req, { cache: 'no-cache' }));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first: a code fix must reach an installed app on its next load. Cache-first kept
  // serving an old js/mutations.js that wrote "undefined" over the saved data, long after the fix
  // shipped. The cache is only the offline fallback. See docs/4-systems/pwa-shell.md.
  event.respondWith(
    fetchFresh(req).then((resp) => {
      if (resp.ok) {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
      }
      return resp;
    }).catch(() => caches.match(req).then((cached) => cached || Response.error()))
  );
});

/* ═══════════════════════════════════════════
   WORKOUT TRACKER — SERVICE WORKER
   Version is injected by the app on registration
   via the SW_VERSION query parameter.

   Strategy: network-first for the app shell (cache = offline),
   pass-through for all external APIs.
   Cache is named per-version so deploys bust
   stale caches automatically.
═══════════════════════════════════════════ */

// Derive cache name from the version query param injected at registration time.
// Falls back to 'workout-tracker-dev' during local development.
const VERSION    = new URL(self.location).searchParams.get('v') || 'dev';
const CACHE_NAME = `workout-tracker-${VERSION}`;

// Domains that must never be cached — always go to network.
const PASSTHROUGH = [
  'googleapis.com',
  'accounts.google.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'gstatic.com',
];

// App shell, saved on install so the app opens fully styled offline
const SHELL = ['./', './styles.css', './bodymap-paths.js'];
// Version-pinned in index.html, so the saved copy never goes stale
const CHART_LIB = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';

function isPassthrough(url) {
  return PASSTHROUGH.some(domain => url.includes(domain));
}

// ── Install: pre-cache the app shell ─────────────────────────────
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all([
        cache.addAll(SHELL),
        cache.add(CHART_LIB).catch(err => console.warn('[SW] Chart library not cached:', err)),
      ]))
      .catch(err => console.warn('[SW] Pre-cache failed:', err))
  );
  // Activate immediately — don't wait for existing tabs to close
  self.skipWaiting();
});

// ── Activate: delete caches from previous versions ───────────────
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith('workout-tracker-') && key !== CACHE_NAME)
          .map(key => {
            console.log('[SW] Deleting old cache:', key);
            return caches.delete(key);
          })
      )
    )
  );
  // Take control of all open clients immediately
  self.clients.claim();
});

// ── Fetch: network-first, cache as the offline fallback ──────────
// Serving the cache first kept phones on the previous build until a
// second reload, so a deploy looked broken. Online always gets the
// deployed files; offline still opens from the cache.
self.addEventListener('fetch', e => {
  const url = e.request.url;

  // Never intercept non-GET requests or passthrough domains
  if (e.request.method !== 'GET' || isPassthrough(url)) return;

  if (url === CHART_LIB) {
    e.respondWith(caches.match(url).then(cached => cached || fetch(e.request)));
    return;
  }

  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then(cached => cached || Response.error()))
  );
});

// ── Message: force update from app ───────────────────────────────
// The app can post { type: 'SKIP_WAITING' } to force an update
// without the user needing to close all tabs.
self.addEventListener('message', e => {
  if (e.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

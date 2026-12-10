const CACHE_NAME = 'baigamgab-v15';
const urlsToCache = [
  '/index.html',
  '/login.html',
  '/welcome.html',
  '/admin.html',
  '/css/styles.css',
  '/css/welcome.css',
  '/js/brand.js',
  '/js/access.js',
  '/js/data.js',
  '/js/firebase-config.js',
  '/js/a11y.js',
  '/js/ui.js',
  '/js/prefs.js',
  '/js/functions.js',
  '/js/stock.js',
  '/js/purchasing.js',
  '/js/payments.js',
  '/js/quotes.js',
  '/js/report.js',
  '/js/tasks.js',
  '/js/app.js',
  '/js/sarabun-font.js',
  '/manifest.json',
  '/icons/favicon.svg',
  '/icons/favicon-32.png',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/logo-128.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

// Network-first for same-origin GETs so fresh deploys show immediately;
// fall back to cache when offline.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === self.location.origin;

  if (sameOrigin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req))
    );
  } else {
    event.respondWith(caches.match(req).then((r) => r || fetch(req)));
  }
});

self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

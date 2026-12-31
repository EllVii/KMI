const CACHE_NAME = 'kmi-public-v8';
const CORE = [
  './',
  './index.html',
  './about.html',
  './resources.html',
  './edu.html',
  './outreach.html',
  './ministry-areas.html',
  './connect.html',
  './faq.html',
  './media.html',
  './privacy.html',
  './offline.html',
  './assets/styles.css',
  './assets/photos.css',
  './assets/app.js',
  './assets/chatbot.js',
  './assets/logo.jpg?v=clean2',
  './assets/kmi-corporate-logo.svg',
  './assets/kmi-favicon.webp'
];

const NETWORK_ONLY_PATHS = [
  '/api/',
  '/webhooks/',
  '/health',
  '/login',
  '/auth',
  '/c-panel',
  '/cpanel',
  '/staff',
  '/admin',
  '/crm',
  '/plans',
  '/timeline',
  '/brochure',
  '/give',
  '/receipts',
  '/crypto-donations'
];

function isNetworkOnly(url) {
  return NETWORK_ONLY_PATHS.some(path => url.pathname.toLowerCase().includes(path));
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('kmi-public-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isNetworkOnly(url)) {
    if (request.mode === 'navigate') {
      event.respondWith(fetch(request).catch(() => caches.match('./offline.html')));
    }
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok && !/\b(?:private|no-store)\b/i.test(response.headers.get('Cache-Control') || '') && !isNetworkOnly(new URL(response.url || request.url))) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match('./offline.html')))
    );
    return;
  }

  if (['style', 'script', 'image', 'font'].includes(request.destination)) {
    event.respondWith(
      caches.match(request).then(cached => {
        const network = fetch(request)
          .then(response => {
            if (response.ok && !/\b(?:private|no-store)\b/i.test(response.headers.get('Cache-Control') || '') && !isNetworkOnly(new URL(response.url || request.url))) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
  }
});

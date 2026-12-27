
const VERSION = '__MIALIKE_SW_VERSION__';
const STATIC_CACHE = VERSION + '-static';
const IMG_CACHE = VERSION + '-img';
const PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './css/tail.css',
  './css/zonefan.css',
  './css/topbar.css',
  './css/connect.css',
  './css/panel.css',
  './css/narrow.css',
  './css/src-tags.css',
  './css/hub-header-solo.css',
  './manifest.webmanifest',
  './assets/branding/icon-192.png',
  './assets/branding/icon-512.png',
  './assets/branding/favicon.png',
  './assets/branding/mialike.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.indexOf('mialike-') === 0 && k !== STATIC_CACHE && k !== IMG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isGet(request) {
  return request.method === 'GET';
}

function isApi(url) {
  return url.pathname.indexOf('/api') === 0;
}

function isHashedAsset(url) {
  return url.pathname.indexOf('/assets/') === 0;
}

function isImage(req) {
  return req.destination === 'image';
}

self.addEventListener('fetch', (event) => {
    const req = event.request;
  if (!isGet(req)) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (isApi(url)) return; 
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          try {
            const copy = res.clone();
            const c = await caches.open(STATIC_CACHE);
            await c.put('./index.html', copy);
          } catch (_) { /* */ }
          return res;
        } catch (_) {
          const m = await caches.match('./index.html', { ignoreSearch: true });
          if (m) return m;
          return new Response('MiaLike sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        }
      })(),
    );
    return;
  }
  if (isHashedAsset(url)) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(STATIC_CACHE).then((c) => c.put(req, copy));
        return res;
      })),
    );
    return;
  }
  
  if (['/styles.css', '/css/tail.css', '/css/zonefan.css', '/css/topbar.css', '/css/connect.css', '/css/panel.css', '/css/narrow.css', '/css/src-tags.css', '/css/hub-header-solo.css'].includes(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          const copy = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(req, copy));
          return res;
        }).catch(() => hit);
        return hit || net;
      }),
    );
    return;
  }
  
  if (url.pathname === '/manifest.webmanifest' || url.pathname === '/favicon.ico') {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(STATIC_CACHE).then((c) => c.put(req, copy));
        return res;
      })),
    );
    return;
  }
  if (isImage(req)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          const copy = res.clone();
          caches.open(IMG_CACHE).then((c) => c.put(req, copy));
          return res;
        });
        return hit || net;
      }),
    );
  }
});

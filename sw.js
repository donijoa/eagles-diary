/* =====================================================================
   이글스 직관 다꾸 🦅 — Service Worker
   - 정적 셸(HTML/CSS/JS/아이콘/수리 SVG 스티커): stale-while-revalidate
   - data/games.json: network-first (온라인이면 항상 최신, 오프라인이면 캐시)
   - data/stadiums.json: 정적 셸 precache (오프라인에서도 구장 가이드 열림)
   - 페이지 이동(navigation): network-first → 오프라인일 때 캐시된 index.html
   ===================================================================== */

var VERSION = 'eagles-diary-v2.1.0';

var SHELL = [
  './',
  './index.html',
  './styles.css?v=2.1.0',
  './app.js?v=2.1.0',
  './manifest.json',
  './data/games.json',
  './data/schedule-2027.json',
  './data/stadiums.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './assets/svg/suri-home.svg',
  './assets/svg/suri-win.svg',
  './assets/svg/suri-loss.svg',
  './assets/svg/suri-chimaek.svg',
  './assets/svg/suri-bread.svg',
  './assets/svg/suri-catcher.svg',
  './assets/svg/suri-tiger.svg',
  './assets/svg/suri-cheerleader.svg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION)
      .then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf('eagles-diary-') === 0 && key !== VERSION) {
            return caches.delete(key);
          }
          return null;
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function offlineResponse() {
  return new Response(JSON.stringify({ error: 'offline' }), {
    status: 503,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

/* data/games.json — network-first, cache as fallback */
function handleGames(request) {
  var key = new URL('./data/games.json', self.registration.scope).href;
  return caches.open(VERSION).then(function (cache) {
    return fetch(request, { cache: 'no-store' })
      .then(function (res) {
        if (res && res.ok) cache.put(key, res.clone());
        return res;
      })
      .catch(function () {
        return cache.match(key).then(function (cached) {
          return cached || offlineResponse();
        });
      });
  });
}

/* navigation — network-first, fall back to cached app shell */
function handleNavigate(request) {
  return caches.open(VERSION).then(function (cache) {
    return fetch(request)
      .then(function (res) {
        if (res && res.ok) {
          cache.put(new URL('./index.html', self.registration.scope).href, res.clone());
        }
        return res;
      })
      .catch(function () {
        return cache.match(request, { ignoreSearch: true })
          .then(function (cached) {
            if (cached) return cached;
            return cache.match(new URL('./index.html', self.registration.scope).href);
          })
          .then(function (cached) {
            return cached || cache.match(new URL('./', self.registration.scope).href);
          })
          .then(function (cached) {
            return cached || new Response('오프라인 상태예요. 인터넷에 연결한 뒤 다시 열어 주세요.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
          });
      });
  });
}

/* static shell — stale-while-revalidate */
function staleWhileRevalidate(event, request) {
  var networkPromise = caches.open(VERSION).then(function (cache) {
    return fetch(request).then(function (res) {
      if (res && res.ok) cache.put(request, res.clone());
      return res;
    });
  });
  return caches.open(VERSION).then(function (cache) {
    return cache.match(request, { ignoreSearch: true }).then(function (cached) {
      if (cached) {
        event.waitUntil(networkPromise.catch(function () { return null; }));
        return cached;
      }
      return networkPromise.catch(function () {
        return new Response('오프라인 상태예요.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      });
    });
  });
}

/* network-first with cache fallback for HTML/CSS/JS/JSON (prevents mixed-version UI bugs) */
function networkFirst(request) {
  return caches.open(VERSION).then(function (cache) {
    return fetch(request, { cache: 'no-store' })
      .then(function (res) {
        if (res && res.ok) cache.put(request, res.clone());
        return res;
      })
      .catch(function () {
        return cache.match(request, { ignoreSearch: true }).then(function (cached) {
          return cached || new Response('오프라인 상태예요.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        });
      });
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url;
  try { url = new URL(request.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  if (url.pathname.indexOf('/data/games.json') !== -1) {
    event.respondWith(handleGames(request));
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigate(request));
    return;
  }
  if (/\.(css|js|json|html)$/i.test(url.pathname)) {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(event, request));
});

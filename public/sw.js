const CACHE_NAME = 'terrarkana-v1';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/assets/sprites/manifest.json',
  '/assets/sprites/eldrin.png',
  '/assets/sprites/eldrin_ritratto.png',
  '/assets/sprites/ilde.png',
  '/assets/sprites/ilde_ritratto.png',
  '/assets/sprites/aren.png',
  '/assets/sprites/aren_ritratto.png',
  '/assets/sprites/nira.png',
  '/assets/sprites/nira_ritratto.png',
  '/assets/sprites/timo.png',
  '/assets/sprites/timo_ritratto.png',
  '/assets/sprites/aurelia.png',
  '/assets/sprites/aurelia_ritratto.png',
  '/assets/sprites/pelagio.png',
  '/assets/sprites/pelagio_ritratto.png',
  '/assets/sprites/viandante_grigio.png',
  '/assets/sprites/viandante_grigio_ritratto.png',
  '/assets/sprites/ismara.png',
  '/assets/sprites/ismara_ritratto.png',
  '/assets/sprites/callisto.png',
  '/assets/sprites/callisto_ritratto.png',
  '/assets/sprites/nereo.png',
  '/assets/sprites/nereo_ritratto.png',
  '/assets/sprites/archita.png',
  '/assets/sprites/archita_ritratto.png',
  '/assets/sprites/ipparco.png',
  '/assets/sprites/ipparco_ritratto.png',
  '/assets/sprites/donna_laodice.png',
  '/assets/sprites/donna_laodice_ritratto.png',
  '/assets/sprites/ermete.png',
  '/assets/sprites/ermete_ritratto.png',
  '/assets/sprites/tessa.png',
  '/assets/sprites/tessa_ritratto.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_URLS.map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'reload' });
            if (response && response.ok) {
              await cache.put(url, response);
            }
          } catch {
            // Ignora eventuali risorse opzionali assenti durante il precache
          }
        })
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function notifyOfflineMissing(url) {
  try {
    const clients = await self.clients.matchAll({ type: 'window' });
    for (const client of clients) {
      client.postMessage({ type: 'TERRARKANA_OFFLINE_MISSING', url });
    }
  } catch {
    // Nessun client raggiungibile
  }
}

function buildOfflineResponse(request) {
  if (request.mode === 'navigate') {
    const html = `<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Terrarkana — Modalità offline</title>
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; display: grid; place-items: center; min-height: 100vh; padding: 24px; text-align: center; }
      .card { max-width: 480px; background: #1e293b; border: 2px solid rgba(245, 158, 11, 0.7); border-radius: 16px; padding: 28px; }
      h1 { color: #fcd34d; margin: 0 0 12px; font-size: 26px; }
      p { color: #cbd5e1; line-height: 1.5; margin: 0; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Connessione assente</h1>
      <p>Questa pagina di Terrarkana non è stata ancora salvata offline. Riconnettiti alla rete per aprirla: i tuoi salvataggi restano al sicuro.</p>
    </div>
  </body>
</html>`;
    return new Response(html, {
      status: 503,
      statusText: 'Offline',
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Terrarkana-Offline': '1',
      },
    });
  }

  return new Response(
    JSON.stringify({
      offline: true,
      message: 'File non disponibile offline: connettiti alla rete per scaricarlo.',
      url: request.url,
    }),
    {
      status: 503,
      statusText: 'Offline',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Terrarkana-Offline': '1',
      },
    }
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: false });

      if (cached) {
        event.waitUntil(
          fetch(request)
            .then((networkRes) => {
              if (networkRes && networkRes.ok && networkRes.type === 'basic') {
                return cache.put(request, networkRes.clone());
              }
              return undefined;
            })
            .catch(() => undefined)
        );
        return cached;
      }

      try {
        const networkRes = await fetch(request);
        if (networkRes && networkRes.ok && networkRes.type === 'basic') {
          await cache.put(request, networkRes.clone());
        }
        return networkRes;
      } catch {
        if (request.mode === 'navigate') {
          const fallbackShell =
            (await cache.match('/index.html')) || (await cache.match('/'));
          if (fallbackShell) return fallbackShell;
        }
        event.waitUntil(notifyOfflineMissing(request.url));
        return buildOfflineResponse(request);
      }
    })()
  );
});

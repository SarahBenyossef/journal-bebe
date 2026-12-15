// Journal bébé : fonctionnement hors ligne.
// La page est toujours rechargée depuis internet quand c'est possible (pour avoir la dernière version),
// et la copie enregistrée sert de secours sans connexion.
const CACHE = 'journal-bebe-v9';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html'])));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const putInCache = (req, res) => {
  if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' || url.origin === location.origin) {
    e.respondWith(
      // cache: 'no-cache' = toujours vérifier auprès du serveur, pour voir les mises à jour tout de suite
      fetch(req, { cache: 'no-cache' }).then(res => putInCache(req, res))
        .catch(() => caches.match(req, { ignoreSearch: true }).then(m => m || caches.match('./index.html')))
    );
  } else if (/fonts\.(googleapis|gstatic)\.com$|^cdn\.jsdelivr\.net$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(res => putInCache(req, res))));
  }
});

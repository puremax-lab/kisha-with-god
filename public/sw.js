// Lets the site be installed on the home screen and opened without network.
// - Pages: network first, so a participant always gets the latest version
//   when online; the copy kept on the phone is only used offline.
// - Built files in assets/ have a hash in their name and never change:
//   they are served from the phone at once (much faster on repeat visits).
// Supabase (another origin) is never cached here: the notebook has its own
// offline copy.
const CACHE = 'kwg-v2';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const noms = await caches.keys();
    await Promise.all(noms.filter((nom) => nom !== CACHE).map((nom) => caches.delete(nom)));
    await self.clients.claim();
  })());
});

async function garder(request, reponse) {
  if (reponse.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, reponse.clone());
  }
  return reponse;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (url.pathname.includes('/assets/')) {
    event.respondWith(caches.match(request).then((gardee) => gardee || fetch(request).then((r) => garder(request, r))));
    return;
  }

  event.respondWith((async () => {
    try {
      return await garder(request, await fetch(request));
    } catch (erreur) {
      const gardee = await caches.match(request, { ignoreSearch: request.mode === 'navigate' });
      if (gardee) return gardee;
      throw erreur;
    }
  })());
});

// Lets the site be installed on the home screen and opened without network.
// Network first: a participant always gets the latest version when online;
// the last copy kept on the phone is only used offline. Supabase (another
// origin) is never cached here: the notebook has its own offline copy.
const CACHE = 'kwg-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const noms = await caches.keys();
    await Promise.all(noms.filter((nom) => nom !== CACHE).map((nom) => caches.delete(nom)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      const reponse = await fetch(request);
      if (reponse.ok) {
        const copie = reponse.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copie));
      }
      return reponse;
    } catch (erreur) {
      const gardee = await caches.match(request, { ignoreSearch: request.mode === 'navigate' });
      if (gardee) return gardee;
      throw erreur;
    }
  })());
});

// Offline support. Online, the newest files always win; offline, the saved copy is used.
// If you add a file to the game, add it here too (npm test checks this).
const CACHE = 'age-of-quests-v1';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/game.css',
  'js/main.js', 'js/config.js', 'js/engine.js', 'js/scene.js', 'js/art.js', 'js/backup.js',
  'js/i18n.js', 'js/lang/en.js', 'js/lang/pt.js',
  'js/questions/index.js', 'js/questions/numbers.js',
  'js/questions/en/level1.js', 'js/questions/en/level2.js', 'js/questions/en/level3.js', 'js/questions/en/level4.js',
  'js/questions/pt/level1.js', 'js/questions/pt/level2.js', 'js/questions/pt/level3.js', 'js/questions/pt/level4.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('age-of-quests-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = () => cache.match(request, { ignoreSearch: true })
      .then(hit => hit || (request.mode === 'navigate' ? cache.match('./') : undefined));
    // On a very slow connection, do not keep the player waiting for files we already have.
    const slow = new Promise(resolve => setTimeout(async () => { const hit = await saved(); if (hit) resolve(hit); }, 2500));
    // no-cache: always ask whether a file changed, so an update never mixes old and new files.
    const fresh = fetch(request, { cache: 'no-cache' }).then(response => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    });
    try { return await Promise.race([fresh, slow]); } catch { return (await saved()) || Response.error(); }
  })());
});

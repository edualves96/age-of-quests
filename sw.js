// Offline support and updates. The game always runs from one complete release, saved on the device.
// A new release is downloaded next to the old one, and used only if every file is there and is the right one.
// While you work on the game at http://localhost, this steps aside, so every reload shows your changes.

/* Written by "npm run release". Do not edit by hand. */
const RELEASE = '6c92d09d91d4a160';
const FILES = {
  './': '151a5bd74b805335',
  'index.html': '151a5bd74b805335',
  'manifest.webmanifest': '6eef0ca9b9793273',
  'css/game.css': '70b8b6006b4fca80',
  'icons/apple-touch-icon.png': '24a23d90581cbe0c',
  'icons/icon-192.png': '55e17dd01157a2ba',
  'icons/icon-512.png': 'f4caf96b481420a3',
  'icons/maskable-512.png': 'f4caf96b481420a3',
  'js/art.js': '2185275c9d698ea6',
  'js/backup.js': '7018df989c0799b0',
  'js/config.js': 'cfb752859e30610f',
  'js/engine.js': '9de5c19858af04af',
  'js/i18n.js': '5dea85bf63f42b3c',
  'js/lang/en.js': '3f38684a341883e6',
  'js/lang/pt.js': 'e64a71766bd74c9d',
  'js/main.js': '9090ec485ab07531',
  'js/questions/en/level1.js': '4ae5a96c6fc61d48',
  'js/questions/en/level2.js': '5020da4bff4f2983',
  'js/questions/en/level3.js': 'f2fe0d5853b077a7',
  'js/questions/en/level4.js': 'd79c522d2eeea1eb',
  'js/questions/index.js': '430d941aaa9d3c16',
  'js/questions/numbers.js': '6acee3244312a7be',
  'js/questions/pt/level1.js': 'c77e5eac43f190c4',
  'js/questions/pt/level2.js': '2b47c33392f19491',
  'js/questions/pt/level3.js': '78d53ed4730df3b6',
  'js/questions/pt/level4.js': 'd9bac11e665020aa',
  'js/scene.js': '46cc524572a85ac0',
};
/* End of the written part. */

const CACHE = `age-of-quests-${RELEASE}`;

async function fingerprint(response) {
  const bytes = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

async function get(file, hash) {
  const right = async response => response?.ok && await fingerprint(response.clone()) === hash;
  // Most files do not change between releases: take those from the release already here.
  const here = await caches.match(file, { ignoreSearch: true });
  if (await right(here)) return here;
  // The time in the address skips old copies still kept along the way.
  const fresh = await fetch(`${file}?${Date.now()}`, { cache: 'no-store' });
  if (await right(fresh)) return fresh;
  throw new Error(`${file} is not from release ${RELEASE} yet`); // the browser tries again on the next visit
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const files = await Promise.all(Object.entries(FILES).map(async ([file, hash]) => [file, await get(file, hash)]));
    const cache = await caches.open(CACHE);
    await Promise.all(files.map(([file, response]) => cache.put(file, response)));
  })());
});

// A new release waits until the game is closed, or until the page says this is a good moment (js/main.js).
self.addEventListener('message', e => { if (e.data === 'use this release') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('age-of-quests-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (location.hostname === 'localhost') return;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request, { ignoreSearch: true });
    if (saved) return saved;
    try { return await fetch(request); } catch { return (request.mode === 'navigate' && await cache.match('./')) || Response.error(); }
  })());
});

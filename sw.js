// Offline support and updates. The game always runs from one complete release, saved on the device.
// A new release is downloaded next to the old one, and used only if every file is there and is the right one.
// While you work on the game at http://localhost, this steps aside, so every reload shows your changes.

/* Written by "npm run release". Do not edit by hand. */
const RELEASE = '2466955bcfd72240';
const FILES = {
  './': 'ec3d9520a63ad52c',
  'city-building-game/': '6888c3e112014c21',
  'football-game/': 'e5e94eb7e62ac339',
  'educational-games/': 'bc26d3091c787f2d',
  'general-knowledge-questions/': 'fe4622340c85b3af',
  'about/': '381ee017ae321aff',
  'privacy/': '13f578ee3039e6c1',
  'pt/': '3663bc6b081776ea',
  'pt/jogo-de-construir-cidades/': '4785885b23ba3fb3',
  'pt/jogo-de-futebol/': '8bd1c4e281ad0130',
  'pt/jogos-educativos/': 'a9971e3014803c3a',
  'pt/perguntas-de-cultura-geral/': 'b80f5abacee44c39',
  'pt/sobre-nos/': '87c124a2ff218f83',
  'pt/privacidade/': 'c14cc0325440dcaa',
  'manifest.webmanifest': '3185c488f2cfc238',
  'manifest.pt.webmanifest': 'd662b690a25af19e',
  'art/football.svg': '99991688e750bfed',
  'art/home.svg': '8b9fe1e486cfe386',
  'art/town.svg': 'd7d3a4329e44a256',
  'art/waves.svg': 'e3e9858f58f85420',
  'css/football.css': 'bd094505d32df217',
  'css/game.css': '3554496a225ec713',
  'css/site.css': '39e7a084e6aba585',
  'icons/apple-touch-icon.png': '24a23d90581cbe0c',
  'icons/football.svg': '2fd85d13cbc11683',
  'icons/icon-192.png': '55e17dd01157a2ba',
  'icons/icon-512.png': 'f4caf96b481420a3',
  'icons/maskable-512.png': 'f4caf96b481420a3',
  'js/art.js': 'd98089b38d69dd8a',
  'js/backup.js': '18579b1b2a5cf376',
  'js/config.js': 'cca88d452d0cbcef',
  'js/database.js': '9602bf80bcfc6ac2',
  'js/engine.js': '7066069b2a841c7e',
  'js/football/art.js': '8441b5145b4a4152',
  'js/football/config.js': '3245331714796f6f',
  'js/football/engine.js': 'c3bb3212c6759a17',
  'js/football/game.js': '412747d256604203',
  'js/football/pitch.js': '6fe220b32cc31cf7',
  'js/i18n.js': '511fc8b29957b8d5',
  'js/lang/en.js': 'cba175bb919e731d',
  'js/lang/pt.js': '320708c8d25bafc0',
  'js/main.js': 'cc8c3944ea0607f6',
  'js/names.js': 'cee33c1dd78f1edd',
  'js/player.js': 'd49d5327dd477236',
  'js/questions/en/level1.js': '7d04c30b4e818f38',
  'js/questions/en/level2.js': '489b7407d1bf935f',
  'js/questions/en/level3.js': 'a625037071b39e0d',
  'js/questions/en/level4.js': 'f72257b60c243bc1',
  'js/questions/index.js': '93de0008a2277e02',
  'js/questions/numbers.js': '6acee3244312a7be',
  'js/questions/pt/level1.js': '110c82f32d61b70f',
  'js/questions/pt/level2.js': '95ae3cb167548ce2',
  'js/questions/pt/level3.js': '85cb8b831d9ab187',
  'js/questions/pt/level4.js': '418419bf43091674',
  'js/scene.js': 'ff64bb6842cd8e0d',
  'js/shell.js': '22f93cefd0d8659f',
  'js/ui.js': '4e16f2adb7675ec7',
  'js/visit.js': 'fdda4db68be51e57',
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
    try { return await fetch(request); } catch { return (request.mode === 'navigate' && await cache.match(request.url.includes('/pt/') ? 'pt/' : './')) || Response.error(); }
  })());
});

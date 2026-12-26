// Counts visits: how many, from which countries and how people got here, without knowing who they are. Each visit adds one
// to a few totals of the day (database/statistics.sql). It leaves nothing on the device and sends nothing that tells people apart.

import { DATABASE } from './config.js';
import { call } from './database.js';

const OWNER = 'game-with-knowledge-statistics'; // where statistics/statistics.js keeps your code: your own visits do not count

function counts() {
  const { hostname } = location, { userAgent, webdriver, globalPrivacyControl, doNotTrack } = navigator;
  try { if (localStorage.getItem(OWNER)) return false; } catch { /* private mode */ }
  return DATABASE && !['localhost', '127.0.0.1'].includes(hostname) && !globalPrivacyControl && doNotTrack !== '1'
    && !webdriver && !/bot|crawl|spider|headless|lighthouse/i.test(userAgent);
}

const PLACES = {
  google: /(^|\.)google\./, bing: /(^|\.)bing\.com$/, search: /(^|\.)(duckduckgo|yahoo|ecosia|qwant|startpage|yandex)\.|^search\./,
  youtube: /(^|\.)youtube\.com$|^youtu\.be$/, facebook: /(^|\.)(facebook\.com|messenger\.com|fb\.me)$/, instagram: /(^|\.)instagram\.com$/,
  whatsapp: /(^|\.)(whatsapp\.com|wa\.me)$/, tiktok: /(^|\.)tiktok\.com$/, reddit: /(^|\.)reddit\.com$/, x: /(^|\.)(x\.com|twitter\.com|t\.co)$/, github: /(^|\.)github\.com$/,
};

// The plain address sends some people on to their language (tools/pages.js) and leaves here where they came from.
const before = window.name.startsWith('from ') ? window.name.slice(5) : null;
if (before !== null) window.name = '';

// Where a visit comes from, or nothing if it is not one: a reload, the back button, or a link inside the site.
function source() {
  if (window.moved || performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return null;
  const from = before ?? document.referrer;
  if (from.startsWith(new URL('../', import.meta.url).href)) return null;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return 'app';
  if (!from) return 'direct';
  const { hostname } = new URL(from);
  return Object.keys(PLACES).find(place => PLACES[place].test(hostname)) ?? 'other';
}

const device = () => !matchMedia('(pointer: coarse)').matches ? 'computer' : Math.min(screen.width, screen.height) < 600 ? 'phone' : 'tablet';

async function visit() {
  const came = source();
  if (!came) return;
  if (document.prerendering) await new Promise(done => document.addEventListener('prerenderingchange', done, { once: true })); // opened in advance, perhaps for nobody
  if (document.readyState !== 'complete') await new Promise(done => addEventListener('load', done, { once: true })); // the page goes first
  await call('count_visit', {
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'unknown', // tells the country
    device: device(), language: document.documentElement.lang.slice(0, 2), source: came,
    page: document.querySelector('[data-page][aria-current]').dataset.page,
  }, true);
}

const counting = counts(), opened = new Set();
if (counting) visit().catch(() => { /* no internet: it is not worth trying again */ });

export function gameOpened(game) {
  if (!counting || opened.has(game)) return;
  opened.add(game);
  call('count_game', { game }, true).catch(() => { /* as above */ });
}

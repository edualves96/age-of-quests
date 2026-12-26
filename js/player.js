// The player, the same in all the games: a random name that never changes, and points for every right answer.
// They live on this device. The ranking (database/ranking.sql) is told the name and the points, never the age or the answers,
// and only from the first right answer on. Without internet nothing is lost: it is told the next time.

import { POINTS, RANKING } from './config.js';
import { T } from './i18n.js';
import { randomName } from './names.js';

export const PLAYER = 'game-with-knowledge-player';

let me = null;

// { name, points, sent: the points the ranking has, key: what proves they are yours, out: left the ranking }
export function player() {
  try {
    const saved = JSON.parse(localStorage.getItem(PLAYER));
    if (saved?.v === 1) me = saved; // another tab may have played
  } catch { /* private mode: the name lasts until the page is closed */ }
  return me;
}
function change(news) {
  me = { ...player(), ...news };
  try { localStorage.setItem(PLAYER, JSON.stringify(me)); } catch { /* as above */ }
}

// Gives a name to whoever starts a first game, and returns it. After that it returns nothing.
export function newcomer() {
  if (player()) return null;
  change({ v: 1, name: randomName(T.code), points: 0, sent: 0, key: null, out: false });
  return me.name;
}

export function rightAnswer() {
  newcomer();
  change({ points: player().points + POINTS });
  send();
}

/* The ranking */

async function call(name, details) {
  const response = await fetch(`${RANKING.url}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { apikey: RANKING.key, 'Content-Type': 'application/json' }, body: JSON.stringify(details),
    referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`The ranking answered ${response.status}`);
  return response.status === 204 ? null : response.json();
}

let sending = null;
async function tell() {
  if (!me.key) change({ key: crypto.randomUUID() });
  const { key, name, points } = me;
  // A number after the name comes from the ranking, when others had the same one before.
  const known = await call('save_points', { player: key, player_name: name.replace(/\d+$/, ''), total: points });
  if (player().key === key) change({ name: known.name, sent: known.points });
}
export function send() {
  if (!RANKING || !player() || me.out || me.points <= me.sent) return sending;
  return sending ??= tell().catch(() => { /* no internet, or the ranking is resting: next time */ }).finally(() => { sending = null; });
}

export async function ranking() {
  await send();
  return call('show_ranking', { player: player()?.key ?? null });
}

// Nothing stays in the ranking. The name and the points stay on the device.
export async function leave() {
  await sending;
  await call('leave_ranking', { player: me.key });
  change({ out: true, sent: 0, key: null });
}
export const comeBack = () => change({ out: false });

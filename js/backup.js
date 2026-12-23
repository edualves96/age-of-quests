// A whole town as a short code, to copy on one device and paste on another.
//
// How it works: each part of the town becomes a few zeros and ones (the Age needs only two of them),
// and every five zeros and ones become one character. The first four characters are a check
// worked out from all the others, so a missing or mistyped character is noticed.

import { AGES, BANDS, BUILDINGS } from './config.js';
import { IDS, RES, newGame } from './engine.js';
import { BANK } from './questions/index.js';

// Changing the layout below, or adding a building, needs a new version. Old codes must keep working.
const VERSION = 1;
const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O or U: too easy to misread

const toBits = (n, size) => Math.max(0, Math.min(Math.floor(n), 2 ** size - 1)).toString(2).padStart(size, '0');
const toLetters = bits => bits.match(/.{1,5}/g).map(five => LETTERS[parseInt(five.padEnd(5, '0'), 2)]).join('');

function sum20(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return (h ^ (h >>> 20)) & 0xfffff;
}
const check = body => toLetters(toBits(sum20(body), 20));

// Seen questions are one zero or one each, in file order, so they only make sense with the same question files.
const bankMark = sum20(BANK.map(q => q.id).join());

export function codeFromTown(state) {
  const seen = new Set(state.seen);
  const bits = [
    toBits(VERSION, 5),
    toBits(BANDS.findIndex(b => b.id === state.band), 2),
    toBits(state.age, 2),
    toBits(state.complete ? 1 : 0, 1),
    toBits(state.t, 42),
    ...RES.map(r => toBits(state.res[r], 40)),
    ...IDS.map(id => {
      const { lvl, work } = state.b[id];
      return toBits(lvl, 4) + (work ? '1' + toBits(work.endsAt - state.t, 32) : '0');
    }),
    toBits(state.right, 20),
    toBits(state.wrong, 20),
    toBits(bankMark, 20),
    ...BANK.map(q => seen.has(q.id) ? '1' : '0'),
  ].join('');
  const body = toLetters(bits).replace(/0+$/, '');
  return (check(body) + body).match(/.{1,5}/g).join('-');
}

// The town, or null if the code is incomplete, mistyped or not one of ours.
export function townFromCode(text) {
  const code = text.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
  const body = code.slice(4);
  if (!body || body.includes('U') || code.slice(0, 4) !== check(body)) return null;

  const bits = [...body].map(c => toBits(LETTERS.indexOf(c), 5)).join('');
  let at = 0;
  const read = size => parseInt(bits.slice(at, at += size).padEnd(size, '0'), 2);

  if (read(5) !== VERSION) return null;
  const town = newGame(BANDS[read(2)].id, 0);
  town.age = read(2);
  town.complete = read(1) === 1;
  town.t = read(42);
  for (const r of RES) town.res[r] = read(40);
  for (const id of IDS) {
    const lvl = read(4), work = read(1) ? { kind: id === 'hall' ? 'age' : 'build', endsAt: town.t + read(32) } : null;
    if (lvl > AGES[town.age].maxLevel || (BUILDINGS[id].age > town.age && (lvl || work))) return null;
    town.b[id] = { lvl, work };
  }
  town.right = read(20);
  town.wrong = read(20);
  if (read(20) === bankMark) town.seen = BANK.filter(() => read(1)).map(q => q.id);
  return town;
}

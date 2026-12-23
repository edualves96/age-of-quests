import en1 from './en/level1.js';
import en2 from './en/level2.js';
import en3 from './en/level3.js';
import en4 from './en/level4.js';
import pt1 from './pt/level1.js';
import pt2 from './pt/level2.js';
import pt3 from './pt/level3.js';
import pt4 from './pt/level4.js';
import { makeNumberQuestion } from './numbers.js';
import { BANDS, CATEGORIES } from '../config.js';

const FILES = { en: [en1, en2, en3, en4], pt: [pt1, pt2, pt3, pt4] };

// The id comes from the English text, so saves survive questions being added or reordered.
function hash(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export const linesOf = (code, level, cat) => FILES[code][level - 1][cat].trim().split('\n').map(line => {
  const [q, ...opts] = line.split('|').map(s => s.trim());
  return { q, opts };
});

// Line N in one language and line N in another are the same question.
export const BANK = [1, 2, 3, 4].flatMap(level => CATEGORIES.filter(c => c !== 'num').flatMap(cat => {
  const text = Object.fromEntries(Object.keys(FILES).map(code => [code, linesOf(code, level, cat)]));
  return text.en.map(({ q }, i) => ({
    id: hash(q), cat, level,
    text: Object.fromEntries(Object.keys(FILES).map(code => [code, text[code][i]])),
  }));
}));
const BY_ID = new Map(BANK.map(q => [q.id, q]));

function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickLevel(levels, rng) {
  let roll = rng();
  for (const [level, chance] of Object.entries(levels)) if ((roll -= chance) < 0) return +level;
  return +Object.keys(levels)[0];
}

// Picks a question this player has not seen, avoiding the same subject twice in a row.
// Only the question's id is kept, never its text, so it can be shown in any language.
export function drawQuestion(state, rng = Math.random) {
  const { levels } = BANDS.find(b => b.id === state.band);
  const cats = CATEGORIES.filter(c => c !== state.lastCat);
  const cat = cats[Math.floor(rng() * cats.length)];
  const level = pickLevel(levels, rng);

  if (cat === 'num') {
    state.lastCat = 'num';
    const made = makeNumberQuestion(level, rng);
    const opts = shuffle(made.opts, rng);
    return { ...made, opts, right: opts.indexOf(made.opts[0]) };
  }

  const seen = new Set(state.seen);
  const inBand = BANK.filter(q => levels[q.level]);
  const fresh = inBand.filter(q => !seen.has(q.id));
  let pool = [
    fresh.filter(q => q.cat === cat && q.level === level),
    fresh.filter(q => q.cat === cat),
    fresh,
  ].find(p => p.length);
  if (!pool) {
    state.seen = [];
    pool = inBand.filter(q => q.cat === cat);
  }
  const chosen = pool[Math.floor(rng() * pool.length)];
  state.seen.push(chosen.id);
  state.lastCat = chosen.cat;
  const order = shuffle([0, 1, 2, 3], rng);
  return { cat: chosen.cat, id: chosen.id, order, right: order.indexOf(0) };
}

// The words for a question in one language (a file from js/lang).
export function wording(question, lang) {
  if (question.cat === 'num') {
    return { q: lang.numbers[question.kind](...question.args), opts: question.opts.map(n => n.toLocaleString(lang.locale)) };
  }
  const { q, opts } = BY_ID.get(question.id).text[lang.code];
  return { q, opts: question.order.map(i => opts[i]) };
}

// False for a question saved by an older version, or since removed from the files.
export const exists = question => question.cat === 'num' ? !!question.kind : BY_ID.has(question.id);

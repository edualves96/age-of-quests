import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, drawQuestion, linesOf, wording } from '../js/questions/index.js';
import { makeNumberQuestion } from '../js/questions/numbers.js';
import { BUILDINGS, CATEGORIES } from '../js/config.js';
import { newGame } from '../js/engine.js';
import en from '../js/lang/en.js';
import pt from '../js/lang/pt.js';

const LANGS = { en, pt };
const written = CATEGORIES.filter(c => c !== 'num');

test('both languages have the same number of lines everywhere', () => {
  for (const level of [1, 2, 3, 4]) for (const cat of written) {
    assert.equal(linesOf('pt', level, cat).length, linesOf('en', level, cat).length, `level ${level} ${cat}`);
  }
});

test('every question has four different answers', () => {
  for (const { text } of BANK) for (const { q, opts } of Object.values(text)) {
    assert.equal(opts.length, 4, q);
    assert.equal(new Set(opts.map(o => o.toLowerCase())).size, 4, q);
    assert.ok(opts.every(Boolean), q);
  }
});

test('no question appears twice in a language', () => {
  for (const code of Object.keys(LANGS)) {
    const seen = new Set();
    for (const { text } of BANK) {
      assert.ok(!seen.has(text[code].q), `${code}: ${text[code].q}`);
      seen.add(text[code].q);
    }
  }
});

test('answers that are plain numbers match between languages', () => {
  // A cheap way to catch lines that slipped out of step.
  let compared = 0, different = [];
  for (const { text } of BANK) {
    const a = text.en.opts[0], b = text.pt.opts[0];
    if (!/^\d+$/.test(a) || !/^\d+$/.test(b)) continue;
    compared++;
    if (a !== b) different.push(`${text.en.q} ${a} / ${text.pt.q} ${b}`);
  }
  assert.ok(compared >= 25, `${compared} compared`);
  assert.deepEqual(different, []);
});

test('every level has at least 20 questions in every written subject', () => {
  for (const level of [1, 2, 3, 4]) for (const cat of written) {
    const n = BANK.filter(q => q.level === level && q.cat === cat).length;
    assert.ok(n >= 20, `level ${level} ${cat}: ${n}`);
  }
});

test('number puzzles always have four different, sensible answers', () => {
  for (const level of [1, 2, 3, 4]) for (let i = 0; i < 5000; i++) {
    const q = makeNumberQuestion(level);
    assert.equal(new Set(q.opts).size, 4, `${q.kind} ${q.args}`);
    for (const n of q.opts) assert.ok(Number.isInteger(n) && n > 0, `${q.kind} ${q.args} ${q.opts}`);
  }
});

test('a drawn question reads properly, with the same right answer, in both languages', () => {
  for (const band of ['b1', 'b2', 'b3', 'b4']) {
    const s = newGame(band, 0);
    for (let i = 0; i < 400; i++) {
      const question = drawQuestion(s);
      for (const lang of Object.values(LANGS)) {
        const { q, opts } = wording(question, lang);
        assert.equal(opts.length, 4);
        assert.ok(q && !/undefined|NaN/.test(q + opts), q);
        if (question.cat !== 'num') assert.equal(opts[question.right], BANK.find(b => b.id === question.id).text[lang.code].opts[0]);
      }
    }
  }
});

test('both languages cover the same interface texts', () => {
  const shape = (o, path = '') => Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' ? shape(v, `${path}${k}.`) : [`${path}${k}:${typeof v}`]).sort();
  assert.deepEqual(shape(pt), shape(en));
  for (const lang of Object.values(LANGS)) for (const id of Object.keys(BUILDINGS)) assert.ok(lang.name(id) && lang.blurb(id));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { RULES, BUILDINGS, AGES } from '../js/config.js';

const MIN = 60_000;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);
const reply = (s, id, action, right, now) => {
  const q = E.ask(s, id, action);
  assert.ok(q, `${id}:${action} should be open`);
  return E.answer(s, id, action, right ? q.right : (q.right + 1) % 4, now);
};

test('a right answer starts a ten-minute build and takes the cost', () => {
  const s = E.newGame('b4', 0);
  assert.equal(reply(s, 'farm', 'build', true, 0).right, true);
  assert.equal(s.b.farm.work.endsAt, 10 * MIN);
  near(s.res.timber, 20);
});

test('a wrong answer when building starts nothing and costs nothing', () => {
  const s = E.newGame('b4', 0);
  reply(s, 'farm', 'build', false, 0);
  assert.equal(s.b.farm.work, null);
  near(s.res.timber, 60);
});

test('speeding up: right takes 25% off, wrong adds 10%', () => {
  const s = E.newGame('b4', 0);
  reply(s, 'farm', 'build', true, 0);
  reply(s, 'farm', 'speed', true, 0);
  assert.equal(s.b.farm.work.endsAt, 7.5 * MIN);
  reply(s, 'farm', 'speed', false, 0);
  assert.equal(s.b.farm.work.endsAt, 8.5 * MIN);
});

test('four right answers finish a build on the spot', () => {
  const s = E.newGame('b4', 0);
  reply(s, 'farm', 'build', true, 0);
  for (let i = 0; i < 3; i++) reply(s, 'farm', 'speed', true, 0);
  const last = reply(s, 'farm', 'speed', true, 0);
  assert.deepEqual(last.finished.map(f => f.id), ['farm']);
  assert.equal(s.b.farm.lvl, 1);
});

test('evolving: right raises output, wrong loses a share of that resource only', () => {
  const s = E.newGame('b4', 0);
  s.b.farm.lvl = 1;
  s.res = { grain: 100, timber: 100, stone: 0, coin: 0 };
  reply(s, 'farm', 'evolve', false, 0);
  assert.equal(s.b.farm.lvl, 1);
  near(s.res.grain, 100 * (1 - RULES.evolveWrongLoss));
  near(s.res.timber, 100);
  reply(s, 'farm', 'evolve', true, 0);
  assert.equal(s.b.farm.lvl, 2);
  assert.equal(E.production('farm', 2).grain, 12);
});

test('the Age caps how far a building can evolve', () => {
  const s = E.newGame('b4', 0);
  s.b.farm.lvl = AGES[0].maxLevel;
  assert.equal(E.ask(s, 'farm', 'evolve'), null);
});

test('a build that ends while you are away produces from the moment it ended', () => {
  const s = E.newGame('b4', 0);
  reply(s, 'farm', 'build', true, 0);
  const done = E.settle(s, 60 * MIN);
  assert.equal(done.length, 1);
  near(s.res.grain, 60 + 60 * 2 + 50 * 6);
});

test('closing a question does not swap it for another', () => {
  const s = E.newGame('b4', 0);
  const first = E.ask(s, 'farm', 'build');
  const reloaded = JSON.parse(JSON.stringify(s));
  assert.deepEqual(E.ask(reloaded, 'farm', 'build'), first);
});

test('a question left open past the end of the build is harmless', () => {
  const s = E.newGame('b4', 0);
  reply(s, 'farm', 'build', true, 0);
  E.ask(s, 'farm', 'speed');
  const late = E.answer(s, 'farm', 'speed', 0, 11 * MIN);
  assert.equal(late.stale, true);
  assert.equal(s.b.farm.lvl, 1);
  assert.equal(s.right + s.wrong, 1);
});

test('a clock moved backwards neither pays out nor stretches a build', () => {
  const s = E.newGame('b4', 100 * MIN);
  reply(s, 'farm', 'build', true, 100 * MIN);
  E.settle(s, 40 * MIN);
  near(s.res.grain, 60);
  assert.equal(s.b.farm.work.endsAt, 50 * MIN);
});

test('advancing needs every building of the Age', () => {
  const s = E.newGame('b4', 0);
  s.res = { grain: 1e6, timber: 1e6, stone: 1e6, coin: 1e6 };
  assert.equal(E.allowed(s, 'hall', 'age'), false);
  for (const id of E.IDS) if (BUILDINGS[id].age === 0) s.b[id].lvl = 1;
  reply(s, 'hall', 'age', true, 0);
  E.settle(s, 10 * MIN);
  assert.equal(s.age, 1);
});

// A player who answers on instinct: one question every 15 seconds, no planning.
function simulate(accuracy, seed, sessionMin = Infinity, breakMin = 0, band = 'b4') {
  let x = seed;
  const rng = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const s = E.newGame(band, 0);
  const reached = [0], met = new Set();
  let repeats = 0;
  let now = 0, asked = 0, played = 0;
  while (!s.complete && now < 60 * 24 * 60 * MIN) {
    now += MIN / 4; played += 0.25;
    if (played % sessionMin === 0) now += breakMin * MIN;
    E.settle(s, now);
    while (reached.length <= s.age) reached.push(played);
    const goal = E.nextGoal(s);
    const q = goal.type === 'save' ? null : E.ask(s, goal.id, goal.type, rng);
    if (!q) continue;
    asked++;
    if (q.cat !== 'num') { if (met.has(q.id)) repeats++; met.add(q.id); }
    E.answer(s, goal.id, goal.type, rng() < accuracy ? q.right : (q.right + 1) % 4, now);
  }
  return { complete: s.complete, asked, repeats, playedMin: Math.round(played), ages: reached.map(Math.round), days: +(now / MIN / 1440).toFixed(1) };
}

for (const accuracy of [0.9, 0.7, 0.5, 0.3]) {
  test(`a player who is right ${accuracy * 100}% of the time can finish the city`, t => {
    for (const seed of [11, 222, 3333]) {
      const run = simulate(accuracy, seed);
      t.diagnostic(JSON.stringify(run));
      assert.ok(run.complete);
    }
    t.diagnostic('20 min sessions, 4 h apart: ' + JSON.stringify(simulate(accuracy, 77, 20, 240)));
  });
}

test('every age group can finish at 70% without meeting a written question twice', t => {
  for (const band of ['b1', 'b2', 'b3', 'b4']) for (const seed of [11, 222, 3333]) {
    const { asked, repeats, complete } = simulate(0.7, seed, Infinity, 0, band);
    t.diagnostic(`${band}: ${asked} questions, ${repeats} repeats`);
    assert.ok(complete);
    assert.equal(repeats, 0);
  }
});

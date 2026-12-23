// The rules of the game. No page, no clock: the current time is always passed in,
// so everything here can be tested without waiting ten minutes.

import { RULES, RESOURCES, AGES, BUILDINGS, FINAL_BUILDING } from './config.js';
import { drawQuestion } from './questions/index.js';

export const FULL_TIME = RULES.buildMinutes * 60_000;
export const RES = RESOURCES;
export const IDS = Object.keys(BUILDINGS);

export function newGame(band, now) {
  const b = Object.fromEntries(IDS.map(id => [id, { lvl: 0, work: null }]));
  b.hall.lvl = 1;
  return {
    v: 1, band, t: now, age: 0, b,
    res: { ...RULES.startResources },
    pending: {}, seen: [], lastCat: null,
    right: 0, wrong: 0, complete: false,
  };
}

export function production(id, lvl) {
  return Object.fromEntries(Object.entries(BUILDINGS[id].makes).map(([r, n]) => [r, n * lvl]));
}

export function rates(state) {
  const total = Object.fromEntries(RES.map(r => [r, 0]));
  for (const id of IDS) {
    for (const [r, n] of Object.entries(production(id, state.b[id].lvl))) total[r] += n;
  }
  return total;
}

function accrue(state, until) {
  const minutes = Math.max(0, until - state.t) / 60_000;
  const perMinute = rates(state);
  for (const r of RES) state.res[r] += perMinute[r] * minutes;
  state.t = Math.max(state.t, until);
}

// Brings the town up to date. Work that ended while the player was away counts from
// the moment it ended. Returns what finished, oldest first.
export function settle(state, now) {
  if (now < state.t) {
    // The device clock went backwards: keep every countdown where it was.
    const shift = state.t - now;
    for (const id of IDS) if (state.b[id].work) state.b[id].work.endsAt -= shift;
    state.t = now;
  }
  const finished = [];
  for (;;) {
    const next = IDS.filter(id => state.b[id].work && state.b[id].work.endsAt <= now)
      .sort((x, y) => state.b[x].work.endsAt - state.b[y].work.endsAt)[0];
    if (!next) break;
    const { endsAt, kind } = state.b[next].work;
    accrue(state, endsAt);
    state.b[next].work = null;
    delete state.pending[`${next}:speed`];
    if (kind === 'age') state.age += 1;
    else state.b[next].lvl = 1;
    if (next === FINAL_BUILDING) state.complete = true;
    finished.push({ id: next, kind, age: state.age });
  }
  accrue(state, now);
  return finished;
}

export const canAfford = (state, cost) =>
  Object.entries(cost).every(([r, n]) => state.res[r] >= n);

// Minutes until the cost is covered at today's rates. Infinity if something is not produced yet.
export function minutesUntil(state, cost) {
  const perMinute = rates(state);
  return Math.max(0, ...Object.entries(cost).map(([r, n]) =>
    state.res[r] >= n ? 0 : (n - state.res[r]) / perMinute[r]));
}

export const maxLevel = state => AGES[state.age].maxLevel;

export const missingForAge = state =>
  IDS.filter(id => BUILDINGS[id].age === state.age && state.b[id].lvl === 0);

// Is this action open right now? Actions: build, speed, evolve, age.
export function allowed(state, id, action) {
  const spot = state.b[id];
  switch (action) {
    case 'build':
      return spot.lvl === 0 && !spot.work && BUILDINGS[id].age <= state.age && canAfford(state, BUILDINGS[id].cost);
    case 'speed':
      return !!spot.work;
    case 'evolve':
      return spot.lvl > 0 && spot.lvl < maxLevel(state);
    case 'age':
      return id === 'hall' && !spot.work && !!AGES[state.age].advance
        && missingForAge(state).length === 0 && canAfford(state, AGES[state.age].advance);
    default:
      return false;
  }
}

// The same question waits for you until it is answered: closing it is not a way out.
export function ask(state, id, action, rng = Math.random) {
  if (!allowed(state, id, action)) return null;
  const key = `${id}:${action}`;
  state.pending[key] ??= drawQuestion(state, rng);
  return state.pending[key];
}

export function answer(state, id, action, choice, now) {
  const finished = settle(state, now);
  const key = `${id}:${action}`;
  const question = state.pending[key];
  // The work can finish while the question is on screen. Then nothing is won or lost.
  if (!question || !allowed(state, id, action)) return { stale: true, finished };

  delete state.pending[key];
  const right = choice === question.right;
  state[right ? 'right' : 'wrong'] += 1;
  const result = { right, correct: question.right, finished };
  const spot = state.b[id];

  if (action === 'build' || action === 'age') {
    if (right) {
      const cost = action === 'age' ? AGES[state.age].advance : BUILDINGS[id].cost;
      for (const [r, n] of Object.entries(cost)) state.res[r] -= n;
      spot.work = { kind: action, endsAt: now + FULL_TIME };
    }
  } else if (action === 'speed') {
    result.shift = right ? -RULES.speedUpRight * FULL_TIME : RULES.slowDownWrong * FULL_TIME;
    spot.work.endsAt += result.shift;
    finished.push(...settle(state, now));
  } else if (action === 'evolve') {
    if (right) {
      spot.lvl += 1;
    } else {
      result.lost = {};
      for (const r of Object.keys(BUILDINGS[id].makes)) {
        const n = state.res[r] * RULES.evolveWrongLoss;
        state.res[r] -= n;
        result.lost[r] = n;
      }
    }
  }
  return result;
}

export const progress = (work, now) =>
  Math.min(1, Math.max(0, 1 - (work.endsAt - now) / FULL_TIME));

// One friendly suggestion for the strip at the bottom of the screen.
export function nextGoal(state) {
  const working = IDS.find(id => state.b[id].work);
  const open = IDS.filter(id => BUILDINGS[id].age <= state.age && !state.b[id].lvl && !state.b[id].work);
  const ready = open.find(id => allowed(state, id, 'build'));
  if (ready) return { type: 'build', id: ready };
  if (allowed(state, 'hall', 'age')) return { type: 'age', id: 'hall' };
  if (working) return { type: 'speed', id: working };
  const evolve = IDS.filter(id => allowed(state, id, 'evolve')).sort((x, y) => state.b[x].lvl - state.b[y].lvl)[0];
  if (evolve) return { type: 'evolve', id: evolve };
  if (open.length) return { type: 'save', id: open[0], cost: BUILDINGS[open[0]].cost };
  if (AGES[state.age].advance) return { type: 'save', id: 'hall', cost: AGES[state.age].advance };
  return { type: 'done', id: FINAL_BUILDING };
}

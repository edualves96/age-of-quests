import { AGES, BANDS, BUILDINGS, ENEMIES, FINAL_BUILDING, RULES } from './config.js';
import * as E from './engine.js';
import { building, emptyPlot, grove } from './art.js';
import { Scene, time } from './scene.js';
import { LANGUAGES, T, setLanguage } from './i18n.js';
import { exists, wording } from './questions/index.js';
import { codeFromTown, townFromCode } from './backup.js';
import { createFootball } from './football/game.js';
import { $, answerList, closeButton, esc, icon, num } from './ui.js';

const SAVE = 'age-of-quests';
const sheet = $('#sheet');
const scene = new Scene($('#town'), id => game === 'town' && openBuilding(id));
const football = createFootball({ met: () => state?.seen ?? [], openMenu: () => showFootballMenu() });

let state = null;         // the town
let game = null;          // the one being played, 'town' or 'football'. null on the home screen and everything opened from it
let view = null;          // what the panel shows: { id, mode, action, question, choice, result }
let installPrompt = null;
let earned = {};          // produced since the last "+n" floated up, per building

/* Saving */

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE));
    if (saved?.v !== 1) return null;
    for (const key in saved.pending) if (!exists(saved.pending[key])) delete saved.pending[key];
    return E.upgrade(saved);
  } catch { return null; }
}
function save() {
  if (state) try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
}

/* Words */

const short = n => n < 10_000 ? num(n) : n < 1e6 ? `${(Math.floor(n / 100) / 10).toLocaleString(T.locale)}k` : `${(Math.floor(n / 1e5) / 10).toLocaleString(T.locale)}M`;
const span = ms => {
  const s = Math.round(Math.abs(ms) / 1000), m = Math.floor(s / 60), rest = s % 60;
  return [m && `${m} min`, rest && `${rest} s`].filter(Boolean).join(' ') || '0 s';
};
const wait = minutes => {
  if (!Number.isFinite(minutes)) return null;
  if (minutes < 1) return T.underMinute;
  if (minutes < 90) return T.aboutMinutes(Math.ceil(minutes));
  return T.aboutHours(Math.round(minutes / 60));
};
const makes = (id, lvl) => id === 'barracks'
  ? `<span>${icon('soldier')}${T.soldiers.room(E.room(state, lvl))}</span>`
  : Object.entries(E.production(id, lvl)).map(([r, n]) => `<span>${icon(r)}${T.aMinute(T.amount(r, n))}</span>`).join('');
const list = amounts => Object.entries(amounts).map(([r, n]) => T.amount(r, num(n)));
const haul = loot => `<div class="make">${Object.entries(loot).map(([r, n]) => `<span>${icon(r)}${T.amount(r, num(n))}</span>`).join('')}</div>`;

/* Always-visible parts */

// Everything that is not redrawn as you play. Runs at the start and when the language changes.
function drawWords() {
  document.documentElement.lang = T.html;
  document.title = T.app;
  $('meta[name="apple-mobile-web-app-title"]').content = T.app;
  $('link[rel="manifest"]').href = T.manifest;
  $('meta[name="description"]').content = T.description;
  $('#menu').setAttribute('aria-label', T.menu);
  $('#town').setAttribute('aria-label', T.town);
  $('#stock').setAttribute('aria-label', T.stock);
  $('#stock').innerHTML = E.RES.map(r => `<li title="${T.resources[r]}">${icon(r)}<b data-res="${r}" aria-label="${T.resources[r]}"></b><small data-rate="${r}"></small></li>`).join('');
}

function setText(el, text) { if (el.textContent !== text) el.textContent = text; }

function drawHud() {
  const rate = E.rates(state);
  setText($('#age'), T.ages[state.age]);
  for (const r of E.RES) {
    setText($(`[data-res="${r}"]`), short(state.res[r]));
    setText($(`[data-rate="${r}"]`), rate[r] ? `+${num(rate[r])}/min` : T.noneYet);
  }
  const goal = E.nextGoal(state), { id } = goal, [type, enemy] = goal.type.split(':');
  setText($('#goal'), {
    build: () => T.goal.build(id),
    age: () => T.goal.age(state.age + 1),
    speed: () => state.b[id].work.kind === 'age' ? T.goal.speedAge(state.age + 1) : T.goal.speed(id),
    evolve: () => T.goal.evolve(id),
    save: () => T.goal.save(id === 'hall' ? T.ages[state.age + 1] : T.name(id), wait(E.minutesUntil(state, goal.cost))),
    train: () => T.goal.train,
    hunt: () => T.goal.hunt,
    raid: () => state.raid ? T.goal.battle : T.goal.raid(enemy),
    done: () => T.goal.done,
  }[type]());
  $('#goal').onclick = () => openBuilding(id);
}

const SKY = ['#27364f', '#86aed0', '#4fa8de', '#5d5aa3'];
function drawTown(town) {
  document.body.dataset.age = town.age;
  $('meta[name="theme-color"]').content = SKY[town.age];
  scene.draw(town, Date.now());
}
function drawAll() {
  drawTown(state);
  drawHud();
}

function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), 4300);
}

function announce(finished) {
  if (!finished.length) return;
  save();
  const newAge = finished.some(f => f.kind === 'age');
  if (newAge && document.startViewTransition && !document.hidden) document.startViewTransition(drawAll);
  else drawAll();
  for (const f of finished) {
    toast(f.loot ? T.toastBack(list(f.loot)) : f.kind === 'age' ? T.toastAge(f.age) : T.toastDone(f.id));
    scene.celebrate(f.id);
  }
  if (finished.some(f => f.id === FINAL_BUILDING)) showComplete();
}

/* The panel */

function show(html) {
  sheet.innerHTML = `<div class="body">${html}</div>`;
  // Nothing is behind the home screen, so there the back button of a phone leaves the game.
  sheet.setAttribute('closedby', view.mode === 'home' ? 'none' : 'closerequest');
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}

function openBuilding(id) {
  view = { id, mode: 'info' };
  drawPanel();
}

function heading(id, under) {
  const { lvl, work } = state.b[id], locked = BUILDINGS[id].age > state.age;
  const art = locked ? grove() : lvl || work ? building(id, Math.max(1, lvl), state.age) : emptyPlot();
  return `<div class="top"><svg class="portrait" viewBox="0 0 140 128" aria-hidden="true"><g transform="translate(70 108)">${art}</g></svg>
    <div><h2 id="sheet-title">${T.name(id)}</h2>${under}</div>${closeButton()}</div>`;
}

const needs = cost => `<ul class="need">${Object.entries(cost).map(([r, n]) => `<li><span>${icon(r)}${T.amount(r, num(n))}</span>
  <span class="${state.res[r] >= n ? 'ok' : 'short'}" data-have="${r}" data-need="${n}">${state.res[r] >= n ? T.enough : T.have(num(state.res[r]))}</span></li>`).join('')}</ul>`;

function waitLine(cost) {
  if (E.canAfford(state, cost)) return '';
  const eta = wait(E.minutesUntil(state, cost));
  return `<p class="soft">${eta ? T.enoughIn(eta) : T.notProduced}</p>`;
}

function infoPanel(id) {
  const { lvl, work } = state.b[id], info = BUILDINGS[id];

  if (info.age > state.age) {
    return heading(id, `<p class="soft">${T.blurb(id)}</p>`) + `<p>${T.locked(info.age)}</p>`;
  }

  const working = work ? `<div class="group">
      ${work.kind === 'age' ? `<h3>${T.advancing(state.age + 1)}</h3>` : ''}
      ${work.loot ? `<h3>${T.soldiers.away[work.kind]}</h3><p>${T.soldiers.bringing}</p>${haul(work.loot)}` : ''}
      <div class="clockface" data-clock>${time(work.endsAt - Date.now())}</div><div class="meter"><i style="width:${E.progress(work, Date.now()) * 100}%"></i></div>
      <button class="btn" data-ask="speed">${T.answerToSpeed}</button>
      <p class="stakes">${stakes(id, 'speed')}</p></div>` : '';

  if (work?.kind === 'build') return heading(id, `<p class="soft">${T.underConstruction}</p>`) + working;

  if (lvl === 0) {
    return heading(id, `<p class="soft">${T.blurb(id)}</p>`)
      + `<div class="make">${makes(id, 1)}</div>${needs(info.cost)}
        <button class="btn" data-ask="build" ${E.allowed(state, id, 'build') ? '' : 'disabled'}>${T.build}</button>${waitLine(info.cost)}
        <p class="stakes">${T.buildNote}</p>`;
  }

  const top = heading(id, `<p class="soft">${T.level(lvl)}. ${T.blurb(id)}</p>`) + `<div class="make">${makes(id, lvl)}</div>`;
  const evolve = E.allowed(state, id, 'evolve')
    ? `<div class="group"><h3>${id === 'barracks' ? T.soldiers.nextLevel(lvl + 1) : T.levelMakes(lvl + 1)}</h3><div class="make">${makes(id, lvl + 1)}</div>
        <button class="btn ${id === 'hall' ? 'quiet' : ''}" data-ask="evolve">${T.evolve}</button>
        <p class="stakes">${stakes(id, 'evolve')}</p></div>`
    : `<p class="soft">${state.age < AGES.length - 1 ? T.levelLimit(lvl, state.age) : T.best}</p>`;

  let advance = '';
  if (id === 'hall' && !work && AGES[state.age].advance) {
    const missing = E.missingForAge(state), cost = AGES[state.age].advance;
    advance = `<div class="group"><h3>${T.advanceTo(state.age + 1)}</h3>${needs(cost)}
      ${missing.length ? `<p>${T.finishFirst(missing)}</p>` : waitLine(cost)}
      <button class="btn" data-ask="age" ${E.allowed(state, id, 'age') ? '' : 'disabled'}>${T.advance}</button></div>`;
  }
  return top + working + (id === 'barracks' ? orders() : '') + advance + evolve;
}

// What the soldiers can do. Nothing while they are away, and first things first during a battle.
function orders() {
  const W = T.soldiers, count = state.soldiers, can = action => E.allowed(state, 'barracks', action) ? '' : 'disabled';
  if (state.b.barracks.work) return '';
  if (state.raid) {
    const { enemy, round } = state.raid;
    return `<div class="group"><h3>${W.enemies[enemy]}</h3><p>${W.round(round + 1, RULES.raidRounds)}</p>
      <button class="btn" data-ask="raid:${enemy}">${W.fightOn}</button><p class="stakes">${stakes('barracks', 'raid')}</p></div>`;
  }
  const full = count >= E.room(state);
  const enemies = Object.keys(ENEMIES).filter(e => ENEMIES[e].age <= state.age).reverse();
  return `<div class="group"><h3>${W.count(count, E.room(state))}</h3>
      ${full ? `<p class="soft">${W.full}</p>` : `${needs(RULES.recruitCost)}<button class="btn" data-ask="train" ${can('train')}>${W.train(RULES.recruits)}</button>${waitLine(RULES.recruitCost)}`}</div>
    <div class="group"><h3>${W.hunt}</h3>${count ? haul(E.huntLoot(state)) : `<p class="soft">${W.needSome}</p>`}
      <button class="btn" data-ask="hunt" ${can('hunt')}>${W.goHunt}</button></div>
    ${enemies.length ? '' : `<p class="soft">${W.enemiesLater(ENEMIES.bandits.age)}</p>`}
    ${enemies.map(e => `<div class="group"><h3>${W.enemies[e]}</h3>${count >= ENEMIES[e].soldiers ? haul(E.raidLoot(state, e)) : `<p class="soft">${W.needMore(ENEMIES[e].soldiers)}</p>`}
      <button class="btn" data-ask="raid:${e}" ${can(`raid:${e}`)}>${W.attack}</button></div>`).join('')}`;
}

function stakes(id, action) {
  if (action === 'speed') return T.stakes.speed(span(RULES.speedUpRight * E.FULL_TIME), span(RULES.slowDownWrong * E.FULL_TIME));
  if (action.startsWith('raid')) return T.stakes.raid(RULES.raidRounds);
  if (action === 'train') return T.stakes.train(RULES.recruits);
  if (action === 'evolve' && id === 'barracks') return T.stakes.evolveBarracks;
  if (action === 'evolve') return T.stakes.evolve(RULES.evolveWrongLoss * 100, Object.keys(BUILDINGS[id].makes));
  return T.stakes[action];
}

function verdict({ id, action, result }) {
  const { work, lvl } = state.b[id], V = T.verdict;
  if (result.stale) return ['even', V.stale];
  if (action === 'speed') {
    if (!result.right) return ['bad', V.slower(span(result.shift))];
    return ['good', work ? V.faster(span(result.shift), time(work.endsAt - Date.now())) : result.finished.some(f => f.id === id && f.loot) ? V.back : V.finished];
  }
  if (action.startsWith('raid')) {
    const round = V.round(result.right, result.round, RULES.raidRounds);
    if (!result.over) return [result.right ? 'good' : 'bad', round];
    return [result.won ? 'good' : 'bad', `${round} ${result.won ? V.raidWon(result.won, RULES.raidRounds, span(E.FULL_TIME), list(work.loot)) : V.raidLost}`];
  }
  if (action === 'train' && result.right) return ['good', V.trained(state.soldiers)];
  if (action === 'hunt') return result.right ? ['good', V.hunting(span(E.FULL_TIME), list(work.loot))] : ['bad', V.noHunt];
  if (action === 'evolve') {
    if (result.right) return ['good', V.evolved(id, lvl)];
    return ['bad', id === 'barracks' ? V.free : V.lost(list(result.lost))];
  }
  if (!result.right) return ['bad', V.free];
  return ['good', action === 'age' ? V.ageStarted(state.age + 1, span(E.FULL_TIME)) : V.started(span(E.FULL_TIME))];
}

// What to offer after an answer: the natural next question for this building.
function followUp({ id, action, result }) {
  if (state.b[id].work) return ['speed', action === 'speed' ? T.another : T.speedUp];
  if (action === 'speed' || result.over) return null;
  if (!E.allowed(state, id, action)) return null;
  if (action.startsWith('raid')) return [action, T.soldiers.nextRound];
  return [action, !result.right ? T.tryAnother : action === 'train' ? T.soldiers.trainMore : T.evolveAgain];
}

function questionPanel() {
  const { id, question, choice, result } = view;
  const fight = view.action.startsWith('raid') && T.soldiers.round(result?.round ?? (state.raid?.round ?? 0) + 1, RULES.raidRounds);
  let foot = `<p class="stakes">${stakes(id, view.action)}</p>`;
  if (result) {
    const [tone, text] = verdict(view), next = followUp(view);
    foot = `<p class="verdict ${tone}" role="status">${text}</p><div class="row"><button class="btn quiet" data-do="close">${T.back}</button>${next ? `<button class="btn" data-ask="${next[0]}">${next[1]}</button>` : ''}</div>`;
  }
  return `<div class="top plain"><span class="subject" data-cat="${question.cat}">${T.categories[question.cat]} <span class="soft">${fight || T.name(id)}</span></span>${closeButton()}</div>
    <h2 id="sheet-title">${esc(wording(question, T).q)}</h2>${answerList(question, choice, result)}${foot}`;
}

function drawPanel() {
  show(view.mode === 'question' ? questionPanel() : infoPanel(view.id));
}

function askFor(action) {
  announce(E.settle(state, Date.now()));
  if (view.mode === 'complete') return; // the city was completed just now
  const question = E.ask(state, view.id, action, Math.random, football.seen());
  if (question) {
    view = { id: view.id, mode: 'question', action, question };
    save();
  } else {
    view = { id: view.id, mode: 'info' };
  }
  drawPanel();
  if (question) sheet.querySelector('.answer').focus({ focusVisible: false });
}

function choose(choice) {
  view.choice = choice;
  view.result = E.answer(state, view.id, view.action, choice, Date.now());
  save();
  drawAll();
  if (view.result.right && view.action === 'evolve') scene.celebrate(view.id);
  drawPanel();
  sheet.querySelector('.row .btn:last-child').focus({ focusVisible: false });
  announce(view.result.finished);
}

/* Home, start, menu, finale */

const languageButtons = () => Object.values(LANGUAGES).map(l =>
  `<button class="btn" lang="${l.html}" data-lang="${l.code}" aria-pressed="${l === T}">${l.label}</button>`).join('');

function changeLanguage(code) {
  if (code === T.code) return;
  setLanguage(code);
  drawWords();
  if (game === 'town') { drawAll(); showMenu(); } else if (game === 'football') { football.redraw(); showFootballMenu(); } else showHome();
  sheet.querySelector(`[data-lang="${code}"]`).focus({ focusVisible: false });
}

const gameCard = (picture, name, about, action, started) => `<section class="game"><img src="${picture}" alt="" width="64" height="64"><div><h3>${name}</h3><p>${about}</p></div>
  <button class="btn" data-do="${action}" aria-label="${started ? T.home.resume : T.home.play}: ${name}">${started ? T.home.resume : T.home.play}</button></section>`;

// Your town waits behind the home screen. Without one, a finished city shows where you are heading.
function showHome() {
  const from = view?.page;
  const town = state ? structuredClone(state) : E.newGame('b1', Date.now());
  if (state) E.settle(town, Date.now()); // on a copy: what finished is announced when you go back in
  else { town.age = 3; town.soldiers = 6; for (const id of E.IDS) town.b[id].lvl = 10; }
  game = null;
  football.leave();
  delete document.body.dataset.game;
  document.body.classList.add('starting');
  drawTown(town);
  view = { mode: 'home' };
  show(`<h2 class="title" id="sheet-title" tabindex="-1" autofocus>${T.app}</h2>
    <p>${T.home.intro}</p>
    ${gameCard('icons/icon-192.png', 'Age of Quests', state ? T.home.town(town.age) : T.intro, state ? 'play' : 'title', state)}
    ${gameCard('icons/football.svg', T.football.title, football.career ? T.football.waiting(football.clubName()) : T.football.intro, football.career ? 'football' : 'football-start', football.career)}
    <div class="choices">${Object.entries(T.pages).map(([id, page]) => `<button class="btn quiet" data-page="${id}">${page.label}</button>`).join('')}</div>
    <div class="group"><div class="choices small">${languageButtons()}</div></div>`);
  sheet.querySelector(from ? `[data-page="${from}"]` : 'h2').focus({ focusVisible: false });
  useNewRelease();
}

function showPage(id) {
  view = { mode: 'page', page: id };
  const { title, parts = [], games = [] } = T.pages[id];
  show(`<div class="top plain"><h2 id="sheet-title" tabindex="-1">${title}</h2>${closeButton()}</div>
    ${parts.map(([heading, text]) => !text ? `<h3>${heading}</h3>` : id === 'faq'
      ? `<details><summary>${heading}</summary><p>${text}</p></details>`
      : `<section>${heading ? `<h3>${heading}</h3>` : ''}<p>${text}</p></section>`).join('')}
    ${games.map(g => `<section class="game">${g.icon ? `<img src="${g.icon}" alt="" width="64" height="64">` : '<span aria-hidden="true">?</span>'}
      <div><h3>${g.url ? `<a href="${g.url}">${g.name}</a>` : g.name}</h3><p>${g.about}</p></div></section>`).join('')}
    <button class="btn quiet" data-do="close">${T.home.back}</button>`);
  $('#sheet-title').focus({ focusVisible: false });
}

function showStart() {
  view = { mode: 'start' };
  show(`<div class="top plain"><h2 id="sheet-title">${T.howOld}</h2>${closeButton()}</div>
    <div class="choices">${BANDS.map(b => `<button class="btn" data-band="${b.id}">${T.bands[b.id]}</button>`).join('')}</div>
    <p class="stakes">${T.howOldNote}</p>
    <div class="group"><button class="btn quiet" data-do="enter">${T.backup.have}</button></div>`);
}

function start(town) {
  state = town;
  save();
  play();
}

function play() {
  game = 'town';
  earned = {};
  document.body.classList.remove('starting');
  sheet.close();
  const away = E.settle(state, Date.now());
  if (document.startViewTransition) document.startViewTransition(drawAll); else drawAll();
  announce(away);
}

// Closing something brings back what was behind it: the town, or the home screen.
const leave = () => game ? sheet.close() : showHome();

// Both ways of losing a town ask first. confirming: 'wipe', or the id of the age range to change to.
function showMenu(confirming = null) {
  view = { mode: 'menu' };
  const total = state.right + state.wrong;
  const sure = (text, button) => `<p>${text}</p><div class="row"><button class="btn quiet" data-do="menu">${T.keepTown}</button><button class="btn danger" ${button}>${T.startOver}</button></div>`;
  show(`<div class="top plain"><h2 id="sheet-title">Age of Quests</h2>${closeButton()}</div>
    <p>${T.how(RULES.buildMinutes)}</p>
    ${total ? `<p>${T.answered(state.right, total)}</p>` : ''}
    <div class="group"><h3>${T.difficulty}</h3><div class="choices">${BANDS.map(b => `<button class="btn" data-reband="${b.id}" aria-pressed="${b.id === state.band}">${T.bands[b.id]}</button>`).join('')}</div>
      ${T.bands[confirming] ? sure(T.changeAgeAsk(T.bands[confirming]), `data-band="${confirming}"`) : ''}</div>
    <div class="group"><h3>${T.language}</h3><div class="choices">${languageButtons()}</div></div>
    <div class="group"><h3>${T.backup.heading}</h3><div class="row"><button class="btn quiet" data-do="code">${T.backup.get}</button><button class="btn quiet" data-do="enter">${T.backup.have}</button></div></div>
    ${installPrompt ? `<div class="group"><button class="btn quiet" data-do="install">${T.install}</button></div>` : ''}
    <div class="group"><button class="btn quiet" data-do="home">${T.home.back}</button></div>
    <div class="group">${confirming === 'wipe'
      ? sure(T.startOverAsk, 'data-do="wipe"')
      : `<button class="btn quiet" data-do="confirm">${T.startOver}</button>`}</div>`);
  if (confirming) sheet.querySelector('[data-do="menu"]').focus({ focusVisible: false }); // also scrolls to the question
}

/* The football game: its first question and its menu. The rest is in js/football/game.js */

function enterFootball(begin) {
  game = 'football';
  document.body.dataset.game = 'football';
  document.body.classList.remove('starting');
  sheet.close();
  begin();
}

function showFootballStart() {
  view = { mode: 'start' };
  show(`<div class="top plain"><h2 id="sheet-title">${T.howOld}</h2>${closeButton()}</div>
    <div class="choices">${BANDS.map(b => `<button class="btn" data-career="${b.id}">${T.bands[b.id]}</button>`).join('')}</div>
    <p class="stakes">${T.football.howOldNote}</p>`);
}

// Both ways of losing a career ask first, like in the town's menu.
function showFootballMenu(confirming = null) {
  view = { mode: 'football-menu' };
  const { right, wrong, band } = football.career, W = T.football;
  const sure = (text, button) => `<p>${text}</p><div class="row"><button class="btn quiet" data-do="football-menu">${W.keep}</button><button class="btn danger" ${button}>${T.startOver}</button></div>`;
  show(`<div class="top plain"><h2 id="sheet-title">${W.title}</h2>${closeButton()}</div>
    <p>${W.menuHow}</p>
    ${right + wrong ? `<p>${W.answered(right, right + wrong)}</p>` : ''}
    <div class="group"><h3>${T.difficulty}</h3><div class="choices">${BANDS.map(b => `<button class="btn" data-recareer="${b.id}" aria-pressed="${b.id === band}">${T.bands[b.id]}</button>`).join('')}</div>
      ${T.bands[confirming] ? sure(W.changeAgeAsk(T.bands[confirming]), `data-career="${confirming}"`) : ''}</div>
    <div class="group"><h3>${T.language}</h3><div class="choices">${languageButtons()}</div></div>
    ${installPrompt ? `<div class="group"><button class="btn quiet" data-do="install">${T.install}</button></div>` : ''}
    <div class="group"><button class="btn quiet" data-do="home">${T.home.back}</button></div>
    <div class="group">${confirming === 'wipe'
      ? sure(W.startOverAsk, 'data-do="football-wipe"')
      : `<button class="btn quiet" data-do="football-confirm">${T.startOver}</button>`}</div>`);
  if (confirming) sheet.querySelector('[data-do="football-menu"]').focus({ focusVisible: false });
}

/* Moving a town to another device */

const codeBox = (text, attributes) => `<textarea class="code" id="code" rows="${Math.max(4, Math.ceil(text.length / 24))}" ${attributes} autocomplete="off" autocapitalize="off" spellcheck="false">${text}</textarea>`;

function showCode() {
  view = { mode: 'code' };
  announce(E.settle(state, Date.now()));
  if (view.mode !== 'code') return; // the city was completed just now
  show(`<div class="top plain"><h2 id="sheet-title">${T.backup.title}</h2>${closeButton()}</div>
    <p>${T.backup.about}</p>
    ${codeBox(codeFromTown(state), 'readonly aria-labelledby="sheet-title"')}
    <p class="stakes">${T.backup.how}</p>
    <div class="row"><button class="btn quiet" data-do="menu">${T.backup.back}</button><button class="btn" data-do="copy">${T.backup.copy}</button></div>`);
}

async function copyCode(button) {
  const box = $('#code');
  let copied = true;
  try { await navigator.clipboard.writeText(box.value); } catch {
    box.focus();
    box.select();
    copied = document.execCommand('copy');
  }
  if (copied) button.textContent = T.backup.copied;
}

function showEnter() {
  view = { mode: 'enter' };
  show(`<div class="top plain"><h2 id="sheet-title">${T.backup.enterTitle}</h2>${closeButton()}</div>
    <p id="code-help">${T.backup.enter}</p>
    ${codeBox('', 'aria-labelledby="code-help"')}
    <p class="verdict bad" role="alert" hidden></p>
    <div class="row"><button class="btn quiet" data-do="${state ? 'menu' : 'title'}">${T.backup.back}</button><button class="btn" data-do="check">${T.backup.next}</button></div>`);
  $('#code').focus();
}

function checkCode() {
  const town = townFromCode($('#code').value);
  if (!town) {
    const message = sheet.querySelector('.verdict');
    message.hidden = false;
    message.textContent = T.backup.invalid;
    return;
  }
  view = { mode: 'found', town };
  const buildings = E.IDS.filter(id => town.b[id].lvl).length;
  show(`<div class="top plain"><h2 id="sheet-title">${T.backup.enterTitle}</h2>${closeButton()}</div>
    <p>${T.backup.found(town.age, buildings, town.right)}</p>
    ${state ? `<p>${T.backup.replaces}</p>` : ''}
    <div class="row"><button class="btn quiet" data-do="${state ? 'menu' : 'title'}">${T.backup.back}</button><button class="btn" data-do="open">${T.backup.open}</button></div>`);
  sheet.querySelector('[data-do="open"]').focus({ focusVisible: false });
}

function showComplete() {
  view = { mode: 'complete' };
  const total = state.right + state.wrong;
  show(`<h2 class="title" id="sheet-title">${T.completeTitle}</h2>
    <p>${T.completeBody(state.right, total)}</p>
    <p>${T.completeNext}</p>
    <button class="btn" data-do="close">${T.back}</button>`);
}

sheet.addEventListener('click', e => {
  if (e.target === sheet) { if (view?.mode !== 'home') leave(); return; }
  const button = e.target.closest('button');
  if (!button || button.disabled) return;
  const { ask, choice, band, reband, lang, page, career, recareer } = button.dataset;
  if (ask) return askFor(ask);
  if (choice) return choose(+choice);
  if (band) return start(E.newGame(band, Date.now()));
  if (lang) return changeLanguage(lang);
  if (page) return showPage(page);
  if (reband) return showMenu(reband === state.band ? null : reband);
  if (career) return enterFootball(() => football.start(career));
  if (recareer) return showFootballMenu(recareer === football.career.band ? null : recareer);
  ({
    close: leave,
    home: () => showHome(),
    play: () => play(),
    menu: () => showMenu(),
    confirm: () => showMenu('wipe'),
    wipe: () => { localStorage.removeItem(SAVE); state = null; showHome(); showStart(); },
    title: () => showStart(),
    code: () => showCode(),
    copy: () => copyCode(button),
    enter: () => showEnter(),
    check: () => checkCode(),
    open: () => start(view.town),
    install: async () => { const prompt = installPrompt; installPrompt = null; await prompt.prompt(); if (game === 'football') showFootballMenu(); else showMenu(); },
    football: () => enterFootball(() => football.open()),
    'football-start': () => showFootballStart(),
    'football-menu': () => showFootballMenu(),
    'football-confirm': () => showFootballMenu('wipe'),
    'football-wipe': () => { football.wipe(); showHome(); showFootballStart(); },
  })[button.dataset.do]?.();
});
sheet.addEventListener('cancel', e => {
  if (game) return;
  e.preventDefault();
  if (view?.mode !== 'home') showHome();
});
sheet.addEventListener('close', () => {
  if (sheet.open) return; // already reopened for something else
  if (!game) return showHome();
  const id = view?.id;
  view = null;
  if (id) scene.focus(id);
});
$('#menu').addEventListener('click', () => showMenu());

/* Time passing */

function collectPops(before) {
  const minutes = Math.min(state.t - before, 5000) / 60_000;
  if (minutes <= 0) return;
  E.IDS.forEach((id, i) => {
    if (!state.b[id].lvl) return;
    const bag = earned[id] ??= { n: {}, next: Date.now() + 1500 + i * 700 };
    for (const [r, n] of Object.entries(E.production(id, state.b[id].lvl))) bag.n[r] = (bag.n[r] || 0) + n * minutes;
    if (Date.now() < bag.next) return;
    const whole = Object.entries(bag.n).filter(([, n]) => n >= 1).map(([r, n]) => [r, Math.floor(n)]);
    if (!whole.length) return;
    scene.pop(id, whole.slice(0, 2));
    earned[id] = { n: {}, next: Date.now() + 9000 };
  });
}

function beat() {
  if (document.hidden) return; // coming back to the tab catches everything up
  if (game === 'football') return;
  if (!game) return scene.tick(Date.now());
  const before = state.t;
  const finished = E.settle(state, Date.now());
  announce(finished);
  collectPops(before);
  scene.tick(Date.now());
  drawHud();
  if (view?.mode === 'info') {
    const { work } = state.b[view.id], clock = sheet.querySelector('[data-clock]');
    if (finished.length) drawPanel();
    else if (work && clock) {
      setText(clock, time(work.endsAt - Date.now()));
      sheet.querySelector('.meter i').style.width = `${E.progress(work, Date.now()) * 100}%`;
    }
    // Redraw only when something you were waiting for becomes affordable.
    const before = [...sheet.querySelectorAll('[data-have].short')];
    if (before.some(el => state.res[el.dataset.have] >= +el.dataset.need)) drawPanel();
    else for (const el of before) setText(el, T.have(num(state.res[el.dataset.have])));
  }
}
setInterval(beat, 500);

// No timed saving: every answer saves at once, and settle() works out the rest from the clock.
document.addEventListener('visibilitychange', beat);
// Open in two tabs? Follow whichever one was played last.
addEventListener('storage', e => {
  if (e.key === football.key) {
    if (sheet.open && game === 'football') sheet.close();
    const there = football.reload();
    if (game === 'football' ? !there : view?.mode === 'home') showHome();
    return;
  }
  if (e.key !== SAVE || !e.newValue) return;
  state = load();
  if (game === 'football') return;
  if (!game) { if (view?.mode !== 'page') showHome(); return; }
  if (sheet.open) sheet.close();
  drawAll();
});

/* Install and offline */

addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
// sw.js keeps one complete release on the device. A newer one takes over on the home screen, never in the middle of a game.
const worker = location.hostname === 'localhost' ? null : navigator.serviceWorker;
let release = null;
function useNewRelease() {
  if (view?.mode === 'home') release?.waiting?.postMessage('use this release');
}
if (worker) {
  let updating = !!worker.controller; // on a first visit there is nothing older to replace
  worker.addEventListener('controllerchange', () => {
    if (updating && view?.mode === 'home') location.reload();
    updating = true;
  });
  worker.register('sw.js').then(registration => {
    release = registration;
    useNewRelease();
    registration.addEventListener('updatefound', () => {
      registration.installing?.addEventListener('statechange', useNewRelease);
    });
    return registration.update(); // look now: left alone, the browser takes its time
  }).catch(() => { /* offline, or an update still on its way: the game runs from what is already here */ });
}

drawWords();
state = load();
showHome();
// A page can be linked to directly, such as .../age-of-quests/#privacy
const linked = location.hash.slice(1);
if (Object.hasOwn(T.pages, linked)) showPage(linked);
window.started = true; // see index.html

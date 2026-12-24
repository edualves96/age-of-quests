// Every word the player sees in English, except the questions.

import { LINKS, RULES } from '../config.js';

const ages = ['Dark Age', 'Feudal Age', 'Castle Age', 'Imperial Age'];
const resources = { grain: 'Grain', timber: 'Timber', stone: 'Stone', coin: 'Coin' };
const buildings = {
  hall: ['Hearth Hall', 'The heart of your town. Advance to the next Age from here.'],
  farm: ['Barley Field', 'Slow, golden and dependable.'],
  woodcutter: ["Woodcutter's Camp", 'Chop, stack, repeat.'],
  fishing: ['Fishing Hut', 'The catch is traded for grain.'],
  quarry: ['Quarry', 'Your first source of stone.'],
  windmill: ['Windmill', 'Turns a breeze into bread.'],
  market: ['Market', 'Your first source of coin.'],
  sawmill: ['Water Sawmill', 'The river does the hard part.'],
  mason: ["Masons' Lodge", 'Rough rock in, neat blocks out.'],
  keep: ['Round Keep', 'Safe roads bring paying travellers.'],
  harbour: ['Harbour', 'Ships from everywhere, all paying to dock.'],
  library: ['Great Library', 'Everything you learned, under one roof. Finish it to complete your city.'],
};

const name = id => buildings[id][0];
const and = parts => parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const amount = (r, n) => `${n} ${resources[r].toLowerCase()}`;

export default {
  code: 'en', label: 'English', html: 'en', locale: 'en-US',
  description: 'A calm city-building game where every building starts with a trivia question.',
  ages, resources, name, and, amount,
  blurb: id => buildings[id][1],
  bands: { b1: '6 to 9', b2: '10 to 13', b3: '14 to 17', b4: '18 and up' },
  categories: { geo: 'Geography', hist: 'History', sci: 'Science', art: 'Art and music', sport: 'Sports', nature: 'Nature', num: 'Numbers' },

  menu: 'Menu', close: 'Close', stock: 'Resources', town: 'Your town',
  plot: {
    locked: id => `${name(id)}, not open yet`,
    working: id => `${name(id)}, being built`,
    empty: id => `${name(id)}, empty plot`,
    level: (id, n) => `${name(id)}, level ${n}`,
  },

  noneYet: 'none yet',
  aMinute: text => `${text} a minute`,
  underMinute: 'less than a minute',
  aboutMinutes: n => `about ${n} min`,
  aboutHours: n => `about ${n} hours`,

  goal: {
    build: id => `Build the ${name(id)}`,
    age: i => `Advance to the ${ages[i]}`,
    speed: id => `Speed up the ${name(id)}`,
    speedAge: i => `Speed up the ${ages[i]}`,
    evolve: id => `Evolve the ${name(id)}`,
    save: (what, eta) => `${what}: ready ${eta ? `in ${eta}` : 'once you have the resources'}`,
    done: 'Your city is complete',
  },
  toastAge: i => `Welcome to the ${ages[i]}`,
  toastDone: id => `${name(id)} is finished`,

  enough: 'Ready',
  have: n => `You have ${n}`,
  enoughIn: eta => `You will have enough in ${eta}.`,
  notProduced: 'You do not produce everything you need yet.',
  locked: i => `These woods can be cleared once you reach the <b>${ages[i]}</b>.`,
  underConstruction: 'Under construction',
  advancing: i => `Advancing to the ${ages[i]}`,
  answerToSpeed: 'Answer to speed it up',
  build: 'Build',
  buildNote: 'Answer a question to start. A wrong answer costs nothing.',
  level: n => `Level ${n}`,
  levelMakes: n => `Level ${n} makes`,
  evolve: 'Evolve',
  levelLimit: (n, i) => `Level ${n} is the limit in the ${ages[i]}. Advance to go higher.`,
  best: 'This is as good as it gets.',
  advanceTo: i => `Advance to the ${ages[i]}`,
  finishFirst: ids => `Finish these first: ${and(ids.map(name))}.`,
  advance: 'Advance',

  stakes: {
    build: 'Right: building starts. Wrong: nothing is spent.',
    age: 'Right: your town starts to advance. Wrong: nothing is spent.',
    speed: (faster, slower) => `Right: ${faster} faster. Wrong: ${slower} slower.`,
    evolve: (percent, res) => `Right: evolves at once. Wrong: you lose ${percent}% of your ${and(res.map(r => resources[r].toLowerCase()))}.`,
  },
  verdict: {
    stale: 'That finished while you were thinking. Nothing won, nothing lost.',
    started: span => `Right! Work has started and takes ${span}.`,
    ageStarted: (i, span) => `Right! The ${ages[i]} is ${span} away.`,
    free: 'Not this time. Nothing was spent.',
    slower: span => `Not quite. That adds ${span}.`,
    faster: (span, left) => `Right! ${span} faster. ${left} to go.`,
    finished: 'Right! That finished it.',
    evolved: (id, n) => `Right! ${name(id)} is now level ${n}.`,
    lost: amounts => `Not quite. You lost ${and(amounts)}.`,
  },
  correct: 'Correct', yourAnswer: 'Your answer', back: 'Back to town',
  another: 'Another question', speedUp: 'Speed it up', evolveAgain: 'Evolve again', tryAnother: 'Try another question',

  intro: 'Build a town from the Dark Age to the Imperial Age. Every building starts with a question.',
  home: {
    play: 'Play', resume: 'Continue', back: 'Home screen',
    town: i => `Your town is waiting for you in the <b>${ages[i]}</b>.`,
  },
  // The pages of the home screen, in the order of their buttons.
  pages: {
    games: {
      label: 'Other games', title: 'Other games',
      parts: [['', 'For now there is one game here: this one. New games will show up on this page when they are ready to play.']],
      // To add a game: { name, about, icon: 'icons/file.png', url: 'https://...' }
      games: [
        { name: 'Age of Quests', about: 'Build a town by answering questions. You are here.', icon: 'icons/icon-192.png' },
        { name: 'Next game', about: 'Still a secret.' },
      ],
    },
    faq: {
      label: 'FAQ', title: 'Frequently asked questions',
      parts: [
        ['How do I play?', 'Tap a plot, choose Build and answer a question. Get it right and the work starts. Buildings make resources, and with those you build more, evolve what you have and advance to the next Age.'],
        ['How long does a building take?', `${RULES.buildMinutes} minutes. While you wait you can answer more questions: a right answer takes ${RULES.speedUpRight * 100}% off that time, and a wrong one adds ${RULES.slowDownWrong * 100}%.`],
        ['What happens if I get it wrong?', `When you start a building, nothing: just try another question. When you speed one up, it takes a little longer. When you evolve one, you lose ${RULES.evolveWrongLoss * 100}% of the resource it makes. You never lose buildings.`],
        ['Does my town keep going when I close the game?', 'Yes. Work carries on and your buildings keep making resources. Come back whenever you like.'],
        ['How long is the whole game?', 'About 2 hours and 40 minutes if you get every answer right, and longer with mistakes. You do not have to do it in one go.'],
        ['Is it really free?', 'Yes. There is nothing to buy and there are no ads.'],
        ['Can I change how hard the questions are?', 'Yes, in the game menu, by choosing another age. That starts a new town.'],
        ['Can I play on another device?', 'Yes. In the game menu, “Get my code” turns your town into a code. On the other device, choose “I have a code” and paste it.'],
        ['Can my town disappear?', 'Yes, if you clear your browser data or play in a private window, because it is only saved in this browser. Some browsers also clear sites you have not opened in a while. To be safe, keep a copy of your code.'],
        ['Does it work without internet?', 'Yes, once you have opened the game with a connection.'],
        ['How do I install it?', 'In your browser menu, choose “Install” or “Add to Home screen”. On an iPhone or iPad, it is under the Share button.'],
        ['I found a mistake in a question. What now?', `Thank you for noticing! Tell us ${link(LINKS.report, 'on GitHub')}. That page is public and needs an account, so if you are a child, ask an adult.`],
      ],
    },
    about: {
      label: 'About us', title: 'About us',
      parts: [
        ['', 'Age of Quests is a small, calm game where you build a town with what you know, and with what you learn along the way.'],
        ['Just for fun', 'There is nothing to buy, there are no ads and nobody can pay to win. There is no rush either: the town waits for you.'],
        ['You can make things like this', `We also want to show kids that it is possible to make a game like this one. All of its code is there to see ${link(LINKS.code, 'on GitHub')}.`],
        ['Talk to us', `Found a mistake or have an idea? Write to us ${link(LINKS.report, 'on GitHub')}. That page is public and needs an account, so leave personal details out. If you are a child, ask an adult.`],
        ['', '<small>Age of Quests is an independent project. It is not connected to the Age of Empires series or to Microsoft.</small>'],
      ],
    },
    privacy: {
      label: 'Privacy', title: 'Privacy policy',
      parts: [
        ['', '<b>In short: we do not collect any information about you.</b> There are no accounts, no ads, no cookies and no visitor statistics.'],
        ['What stays on your device', 'Your town, the age group and language you chose, and a copy of the game so it works offline. All of it is saved in your browser and none of it is sent to us.'],
        ['Your town code', 'It holds your town, your age group and which questions you have seen. It has no name or contact details in it, and it only leaves your device if you share it.'],
        ['Where the game lives', `The game is hosted on GitHub Pages. When you open it, GitHub receives your IP address, as any website does, and keeps it for security. We cannot see those records. Read ${link(LINKS.host, "GitHub's privacy statement")}.`],
        ['Children', 'The game never asks for a name, email, photo or any other personal detail. It only asks for an age group, to choose how hard the questions are.'],
        ['Deleting everything', '“Start over”, in the game menu, deletes your town. To delete the language and the copy of the game too, clear this site’s data in your browser.'],
        ['Questions', `Write to us ${link(LINKS.report, 'on GitHub')}. That page is public, so leave personal details out. What you write there is covered by GitHub’s own rules.`],
        ['Changes', 'If any of this changes, this page will say so. Last updated: 24 December 2026.'],
      ],
    },
  },
  howOld: 'How old are you?',
  howOldNote: 'This only sets how hard the questions are. Changing it later starts a new town.',
  how: minutes => `Tap a plot, choose Build and answer a question. Building takes ${minutes} minutes, and more right answers make it faster. Your town keeps working while you are away.`,
  answered: (right, total) => `<b>${right} of ${total}</b> questions answered right so far.`,
  difficulty: 'Question difficulty, by age',
  language: 'Language',
  install: 'Install on this device',
  backup: {
    heading: 'Play on another device',
    get: 'Get my code', have: 'I have a code', back: 'Back',
    title: "Your town's code",
    about: 'This code is your town, written in letters and numbers: its Age, buildings, resources and the questions you have seen.',
    how: 'On the other device, open the game, choose “I have a code” and paste it. It is a copy, so from then on each town goes its own way.',
    copy: 'Copy code', copied: 'Copied',
    enterTitle: 'Open a town',
    enter: 'Paste the code you copied on the other device.',
    next: 'Continue',
    invalid: 'This code is incomplete or has a mistake. Copy it again, from start to finish.',
    found: (i, buildings, right) => `A town in the <b>${ages[i]}</b>, with ${buildings} ${buildings === 1 ? 'building' : 'buildings'} and ${right} right ${right === 1 ? 'answer' : 'answers'}.`,
    replaces: 'It will replace the town on this device. To keep that one, copy its code first.',
    open: 'Open this town',
  },
  changeAgeAsk: band => `<b>Change to “${band}”?</b> Your town will be gone for good, and a new one starts in the ${ages[0]}.`,
  startOver: 'Start over',
  startOverAsk: '<b>Start over?</b> Your town will be gone for good.',
  keepTown: 'Keep my town',
  completeTitle: 'Your city is complete',
  completeBody: (right, total) => `The Great Library is open. You answered <b>${right} of ${total}</b> questions right to get here.`,
  completeNext: 'Your town is still yours. Keep evolving it as long as you like.',

  numbers: {
    add: (a, b) => `What is ${a} + ${b}?`,
    subtract: (a, b) => `What is ${a} − ${b}?`,
    multiply: (a, b) => `What is ${a} × ${b}?`,
    divide: (a, b) => `What is ${a} ÷ ${b}?`,
    double: a => `What is double ${a}?`,
    half: a => `What is half of ${a}?`,
    next: (a, b, c) => `What comes next: ${a}, ${b}, ${c}?`,
    share: (n, a) => `What is one ${{ 4: 'quarter', 5: 'fifth', 10: 'tenth' }[n]} of ${a}?`,
    area: (w, h) => `A field is ${w} m by ${h} m. What is its area in square metres?`,
    percent: (p, n) => `What is ${p}% of ${n}?`,
    square: a => `What is ${a} squared?`,
    solve: (m, c, total) => `If ${m}x + ${c} = ${total}, what is x?`,
    triangle: (a, b) => `Two angles of a triangle are ${a}° and ${b}°. What is the third?`,
    root: a => `What is the square root of ${a}?`,
    power: n => `What is 2 to the power of ${n}?`,
    series: n => `What do the whole numbers from 1 to ${n} add up to?`,
    travel: (speed, minutes) => `At ${speed} km/h, how many kilometres do you cover in ${minutes} minutes?`,
  },
};

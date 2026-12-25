// Every rule and number of Tactical Knowledge lives here. Change it, reload, done.
// Names and texts are in js/lang, under "football".

export const MATCH = {
  questions: 12,  // in a match. In the cup, a draw goes on until the next goal
  theirSteps: 3,  // wrong answers in a row, while the other team has the ball, that let them score
};

export const STARS = { win: 3, draw: 2, loss: 1 }; // for each match, so nobody ever goes down
export const STARS_NEEDED = 10;                    // to be invited by a better club

// steps: right answers in a row you need to score (the last one is the shot).
// salary: coins for each match. The last club is the national team, which plays the cup.
export const CLUBS = [
  { id: 'village', steps: 2, salary: 20 },
  { id: 'town', steps: 2, salary: 50 },
  { id: 'city', steps: 2, salary: 120 },
  { id: 'capital', steps: 3, salary: 300 },
  { id: 'national', steps: 3, salary: 600 },
];
export const RIVALS = 5;                        // teams to play against at each club (names in js/lang)
export const BONUS = { goal: 0.2, win: 0.5 };   // on top of the salary, as a part of it

export const CUP = {
  rounds: 3,      // quarter-final, semi-final and final
  helpedSteps: 2, // after losing a cup match, a goal of yours needs this many right answers...
  maxHelp: 3,     // ...and theirs needs one more wrong answer for each match lost, up to this many
};

// What the salary is for: looks, and nothing that helps to win.
export const LOOKS = {
  hair: { short: 0, curly: 0, long: 0, spikes: 120, bun: 450, rainbow: 1500 },
  boots: { black: 0, red: 60, blue: 300, gold: 2000 },
  cheer: { jump: 0, spin: 150, slide: 800, rocket: 2500 },
};
export const SKINS = 5; // skin tones, all free

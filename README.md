# Game With Knowledge / Joga com o Conhecimento

Calm, single-player games where knowledge is the only currency. Nothing to buy, no accounts, no tracking. In European Portuguese and English.

The first game is **Age of Quests**: build a town through four Ages, train soldiers, and send them hunting or raiding, all by answering trivia.

**Play it: https://edualves96.github.io/age-of-quests/**

## Run it on your computer

```
npm start
```

Then open http://localhost:4310. Node is the only requirement; there is nothing to install.

## Change things

| What | Where |
| --- | --- |
| Build time, bonuses, penalties, costs, output, Ages, level limits, soldiers, enemies and what they are worth | `js/config.js` |
| Name of the installed app | `manifest.pt.webmanifest` and `manifest.webmanifest` (and `app` in `js/lang/`) |
| Questions (`question \| right \| wrong \| wrong \| wrong`) | `js/questions/pt/` and `js/questions/en/`, `level1.js` (easiest) to `level4.js` (hardest) |
| Every other word on screen, including the About us, FAQ, Privacy and Other games pages | `js/lang/pt.js` and `js/lang/en.js` |
| A new game on the Other games page | `pages.games` in both of those files |
| Generated number puzzles | `js/questions/numbers.js` |
| Artwork | `js/art.js` |
| Colours of each Age | top of `css/game.css` |
| Rules | `js/engine.js` |

Line N of a Portuguese question file and line N of the English one are the same question, so add or remove lines in both.

While you work, open the game at http://localhost:4310: every reload shows your changes. At http://127.0.0.1:4310 it behaves like the live game: it works offline, and changes only show up after `npm run release`.

Run `npm test` after a change. It checks the rules, the questions, the offline file list, and that a player who is right only 30% of the time can still finish.

## Online

GitHub Pages serves the `main` branch as it is, so every push updates the live game within a few minutes.

**Before every push, run `npm run release`.** It writes a fingerprint of each game file into `sw.js`. A player's device downloads the new release in the background and switches to it on the home screen, only once every file is there and matches. Without that step players simply stay on the previous release (`npm test` warns about it).

Progress is saved in each player's browser, tied to the web address. The menu can turn a town into a code to paste on another device (`js/backup.js`); nothing is sent anywhere. If that ever changes, update the privacy page too. It can be linked to directly: https://edualves96.github.io/age-of-quests/#privacy. Moving the game to another address starts everyone from zero.

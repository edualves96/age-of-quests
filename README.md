# Game With Knowledge / Joga com o Conhecimento

Calm, single-player games where knowledge is the only currency. Nothing to buy, no accounts, no tracking. In European Portuguese and English.

There are two games, and both are played by answering trivia:

- **Age of Quests**: build a town through four Ages, train soldiers, and send them hunting or raiding.
- **Tactical Knowledge** (Conhecimento Tático): take a football player from a village team to the Planet Cup.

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
| Clubs, salaries, stars, length of a match, and the prices of the looks in Tactical Knowledge | `js/football/config.js` |
| A new game on the Other games page | `pages.games` in both of those files |
| Generated number puzzles | `js/questions/numbers.js` |
| Artwork | `js/art.js`, and `js/football/art.js` for the football game |
| Colours of each Age | top of `css/game.css` |
| Rules | `js/engine.js` and `js/football/engine.js` |
| Screens | `js/main.js` (home and Age of Quests) and `js/football/game.js`, with the moving pitch in `js/football/pitch.js` |

Line N of a Portuguese question file and line N of the English one are the same question, so change both together. Add new questions at the end of a subject: town codes remember the questions a player has seen by their place in the list.

While you work, open the game at http://localhost:4310: every reload shows your changes. At http://127.0.0.1:4310 it behaves like the live game: it works offline, and changes only show up after `npm run release`.

Run `npm test` after a change. It checks the rules, the questions, the offline file list, and that a player who is right only 30% of the time can still finish.

## Online

GitHub Pages serves the `main` branch as it is, so every push updates the live game within a few minutes.

**Before every push, run `npm run release`.** It writes a fingerprint of each game file into `sw.js`. A player's device downloads the new release in the background and switches to it on the home screen, only once every file is there and matches. Without that step players simply stay on the previous release (`npm test` warns about it).

Progress is saved in each player's browser, tied to the web address. Each game has its own save, and each one avoids questions already seen in the other. The menu of Age of Quests can turn a town into a code to paste on another device (`js/backup.js`); nothing is sent anywhere. If that ever changes, update the privacy page too. It can be linked to directly: https://edualves96.github.io/age-of-quests/#privacy. Moving the game to another address starts everyone from zero.

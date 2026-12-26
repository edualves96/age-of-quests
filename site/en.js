// Every word of the web pages in English. The words inside the games are in js/lang/en.js.
// After a change here, run: npm run release

import { BANDS, LINKS, POINTS, RULES } from '../js/config.js';
import { MATCH, STARS, STARS_NEEDED } from '../js/football/config.js';
import words from '../js/lang/en.js';

const link = (url, text) => `<a href="${url}">${text}</a>`;
const ages = BANDS.map(b => words.bands[b.id]);

export default {
  code: 'en', html: 'en', locale: 'en_GB', label: 'English', path: '', manifest: 'manifest.webmanifest',
  name: words.app,
  skip: 'Skip to the content',
  home: 'Home',
  trouble: ['Updating the games…', 'Please try again in a few minutes.'],
  noscript: 'The games need JavaScript. Turn it on in your browser and open this page again.',

  games: {
    title: 'Choose a game',
    play: 'Play', how: 'How to play',
    town: {
      name: 'Age of Quests', about: 'Build a town from the Dark Age to the Imperial Age. Every building starts with a question.',
      facts: 'About 2 h 40 min, as slowly as you like.',
      picture: 'A town at sunset, with a castle, a library, a windmill and a harbour.',
    },
    football: {
      name: words.football.title, about: 'Go from a village team to the great cup. Every pass, tackle and shot is a question.',
      facts: 'Matches of about 4 minutes.',
      picture: 'A football pitch seen from above, where the players are bottle caps with faces.',
    },
    next: { name: 'Next game', about: 'Still a secret.' },
  },

  ranking: {
    title: 'One ranking for all the games',
    about: 'Start a game and you get a random name, such as CrazyNapkin. Every right answer gives you points.',
  },

  calm: {
    title: 'Made to be calm',
    facts: questions => [
      ['Nothing to buy', 'There are no ads, no accounts and no way to pay to win.'],
      ['Questions for your age', `Choose ${ages[0]}, ${ages[1]}, ${ages[2]} or ${ages[3]}, and the questions change to match.`],
      ['No hurry', 'No answer has a clock. Stop whenever you like and carry on another day.'],
      [`More than ${questions} questions`, 'Geography, history, science, art and music, sport, nature and numbers.'],
    ],
    install: 'Install on this device',
  },

  footer: {
    label: 'More pages',
    code: 'See the code',
    note: 'An independent project. It is not connected to the Age of Empires series or to Microsoft.',
  },

  pages: {
    home: {
      slug: '',
      title: 'Free Trivia Games With No Ads | Game With Knowledge',
      description: 'Two calm trivia games for ages 6 and up. Build a town or make it in football by answering questions. Free, with no ads and no accounts, even offline.',
      heading: 'Trivia games where what you know takes you further',
      intro: 'Build a town or make it in football, one question at a time. Free, with no ads and no hurry, for ages 6 and up.',
      picture: 'A town on a green hill, with peg-doll villagers playing football beside it.',
      faq: 'Frequently asked questions',
      questions: [
        ['Is it really free?', 'Yes. There is nothing to buy and there are no ads.'],
        ['Can I change how hard the questions are?', 'Yes, in the menu of each game, by choosing another age. That starts the game from the beginning.'],
        ['Do the two games share questions?', 'They use the same ones, but each game first gives you those you have not seen in either of them.'],
        ['Can I play on another device?', 'Your town, yes. In the menu of Age of Quests, “Get my code” turns it into a code. On the other device, choose “I have a code” and paste it. Your name and your points, and for now your football career, stay on the device where you started.'],
        ['What are the points for?', `For the ranking, which is the same for all the games. Every right answer is worth ${POINTS} points, whatever your age. They buy nothing and nobody can buy them.`],
        ['Can I choose my name?', 'No. The games pick it at random, so nobody writes their real name or something rude. It never changes, unless you clear your browser data. If someone else already has it, yours gets a number.'],
        ['Can my town or my career disappear?', 'Yes, if you clear your browser data or play in a private window, because they are only saved in this browser. Some browsers also clear sites you have not opened in a while. To keep your town safe, save a copy of its code.'],
        ['Does it work without internet?', 'Yes, once you have opened it with a connection.'],
        ['How do I install it?', 'In your browser menu, choose “Install” or “Add to Home screen”. On an iPhone or iPad, it is under the Share button.'],
        ['I found a mistake in a question. What now?', `Thank you for noticing! Tell us ${link(LINKS.report, 'on GitHub')}. That page is public and needs an account, so if you are a child, ask an adult.`],
      ],
    },

    town: {
      slug: 'city-building-game/', label: 'Age of Quests',
      title: 'Age of Quests: Build a City by Answering Trivia',
      description: 'A calm city-building game played with trivia. Every building starts with a question, from the Dark Age to the Imperial Age. Free, no ads, ages 6 and up.',
      heading: 'Age of Quests: build a city with what you know',
      intro: 'You begin with a hall and an empty field. Each right answer starts a building, makes it better or takes your town into the next Age.',
      sections: [
        ['How do I play?', 'Tap a plot, choose Build and answer a question. Get it right and the work starts. Buildings make resources, and with those you build more, evolve what you have and advance to the next Age.'],
        ['The four Ages', 'Your town grows from the Dark Age to the Feudal Age, the Castle Age and the Imperial Age. Each one brings new buildings and another hour of the day, until the Great Library opens and your city is complete.'],
        ['What are the soldiers for?', 'For fetching more resources. In the Barracks, each right answer trains more soldiers. Send them hunting for grain, or, from the Feudal Age on, raiding enemies. Nobody ever attacks your town.'],
        ['How long does a building take?', `${RULES.buildMinutes} minutes. While you wait you can answer more questions: a right answer takes ${RULES.speedUpRight * 100}% off that time, and a wrong one adds ${RULES.slowDownWrong * 100}%.`],
        ['What happens if I get it wrong?', `When you start a building, nothing: just try another question. When you speed one up, it takes a little longer. When you evolve one, you lose ${RULES.evolveWrongLoss * 100}% of the resource it makes. In a raid, one soldier goes home. You never lose buildings.`],
        ['Does my town keep going when I close the game?', 'Yes. Work carries on and your buildings keep making resources. Come back whenever you like.'],
        ['How long is the whole game?', 'About 2 hours and 40 minutes if you get every answer right, and longer with mistakes. You do not have to do it in one go.'],
      ],
    },

    football: {
      slug: 'football-game/', label: words.football.title,
      title: 'Tactical Knowledge: a Football Game Played With Trivia',
      description: 'Take a football player from a village team to the Planet Cup. Every pass, tackle and shot is a trivia question. Free, with no ads, for ages 6 and up.',
      heading: 'Tactical Knowledge: a football career built on right answers',
      intro: 'You begin on a muddy village pitch. Right answers move the ball, score goals and win it back, and good matches bring better clubs.',
      sections: [
        ['How do I play a match?', `A match has ${MATCH.questions} questions and no clock. With the ball, choose who to pass to: each side has its own subject. A right answer takes the ball closer to their goal, and near the goal it is a goal. A wrong one gives the ball to the other team, and then a right answer wins it back. If you miss ${MATCH.theirSteps} in a row while they have it, they score.`],
        ['How do I get to a better club?', `With stars. A win is worth ${STARS.win}, a draw ${STARS.draw} and a loss ${STARS.loss}, so you always move forward. At ${STARS_NEEDED} stars a better club invites you. After four clubs comes the national team, and with it the Planet Cup.`],
        ['What are the coins for?', 'For the looks of your player: hair, boots and goal celebrations. They never help you win.'],
        ['What if I lose a match in the cup?', 'You play it again, and your team helps you a little more each time.'],
        ['How long does it take to lift the cup?', 'About an hour and a half if you get most answers right, and longer with more mistakes. A match takes around 4 minutes, and you can stop at any moment and carry on later.'],
        ['Are the clubs real?', 'No. The clubs, players and countries are all made up.'],
      ],
    },

    about: {
      slug: 'about/', label: 'About us',
      title: 'About Us | Game With Knowledge',
      description: 'Who makes Game With Knowledge and why: small, calm trivia games with nothing to buy, no ads and all of the code out in the open for curious kids.',
      heading: 'About us',
      intro: 'Game With Knowledge is a place for small, calm games where you get ahead with what you know, and with what you learn along the way.',
      sections: [
        ['Just for fun', 'There is nothing to buy, there are no ads and nobody can pay to win. There is no rush either: the games wait for you.'],
        ['You can make things like this', `We also want to show kids that it is possible to make games like these. All of the code is there to see ${link(LINKS.code, 'on GitHub')}.`],
        ['Talk to us', `Found a mistake or have an idea? Write to us ${link(LINKS.report, 'on GitHub')}. That page is public and needs an account, so leave personal details out. If you are a child, ask an adult.`],
        ['Independent', 'This project is not connected to the Age of Empires series or to Microsoft. The clubs, players and countries in Tactical Knowledge are made up.'],
      ],
    },

    privacy: {
      slug: 'privacy/', label: 'Privacy',
      title: 'Privacy Policy | Game With Knowledge',
      description: 'Game With Knowledge never asks who you are: no accounts, no ads and no cookies. The ranking only gets a random name and your points. See how it works.',
      heading: 'Privacy policy',
      intro: '<b>In short: we do not know who you are.</b> There are no accounts, no ads and no cookies. For the ranking, your device sends a random name and your points. We also count visits, without knowing who made them.',
      sections: [
        ['What stays on your device', 'Your town, your football career, the age groups you chose, the last language you used, and a copy of the games so they work offline. All of it is saved in your browser. The only things sent to us are the ones explained below.'],
        ['What goes to the ranking', 'When you start a game you get a random name, such as CrazyNapkin. From your first right answer on, the ranking keeps that name, your points, when you joined, when you last scored, and a random key that proves the points are yours. Everyone can see the name and the points. Your age group and your answers are never sent.'],
        ['Leaving the ranking', 'Open the ranking and choose “Leave the ranking”. Your name, points and key are deleted from it, and you can go on playing without it.'],
        ['How we count visits', 'To know how many people come, and from which countries, each visit adds one to a few totals of the day: the time zone of your device, which tells the country; whether it is a phone, a tablet or a computer; the language; the first page you opened; the kind of place you came from, such as Google; and the games you open. Only the totals are saved. We do not save your IP address or anything that tells you apart from other people, and we leave nothing on your device to count you. If your browser asks sites not to track you, your visit is not counted.'],
        ['Where the ranking and the totals live', `In a database at Supabase, a company that looks after databases. When your device talks to it, Supabase receives your IP address, as any website does. Read ${link(LINKS.database, "Supabase's privacy policy")}.`],
        ['Your town code', 'It holds your town, your age group and which questions you have seen. It has no name or contact details in it, and it only leaves your device if you share it.'],
        ['Where the games live', `The games are hosted on GitHub Pages. When you open them, GitHub receives your IP address, as any website does, and keeps it for security. We cannot see those records. Read ${link(LINKS.host, "GitHub's privacy statement")}.`],
        ['Children', 'The games never ask for a name, email, photo or any other personal detail. They only ask for an age group, to choose how hard the questions are.'],
        ['Deleting everything', '“Start over”, in the menu of each game, deletes your town or your career. To delete your name, your points, the language and the copy of the games too, leave the ranking first and then clear this site’s data in your browser. Without the key, nobody can tell which name in the ranking was yours.'],
        ['Questions', `Write to us ${link(LINKS.report, 'on GitHub')}. That page is public, so leave personal details out. What you write there is covered by GitHub’s own rules.`],
        ['Changes', 'If any of this changes, this page will say so. Last updated: 26 December 2026.'],
      ],
    },
  },
};

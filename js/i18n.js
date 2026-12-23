// The language on screen. T is always the current one: T.build, T.goal.age(1) and so on.
// To add a language: a file in js/lang, four in js/questions, and a line here and in js/questions/index.js.

import en from './lang/en.js';
import pt from './lang/pt.js';

export const LANGUAGES = { pt, en };
const KEY = 'age-of-quests-language';

function preferred() {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGUAGES[saved]) return saved;
  } catch { /* storage blocked: fall through to the browser's language */ }
  return navigator.language?.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export let T = LANGUAGES[preferred()];

export function setLanguage(code) {
  T = LANGUAGES[code];
  try { localStorage.setItem(KEY, code); } catch { /* it just will not be remembered */ }
}

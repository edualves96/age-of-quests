import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DATABASE } from '../js/config.js';
import { NAMES, randomName } from '../js/names.js';
import { SITES } from '../tools/pages.js';

const every = Object.values(NAMES).flat().flatMap(([first, second]) => first.flatMap(a => second.map(b => a + b)));

test('there are thousands of names, all different and short enough to read', () => {
  assert.ok(every.length > 5000);
  assert.equal(new Set(every).size, every.length);
  for (const name of every) assert.ok(/^\p{Lu}\p{Ll}+\p{Lu}\p{Ll}+$/u.test(name) && name.length <= 24 && name === name.normalize('NFC'), name);
});

test('a random name is one of them, in the language of the page', () => {
  for (const { code } of SITES) for (const n of [0, 0.3, 0.7, 0.999999]) {
    const name = randomName(code, () => n);
    assert.ok(NAMES[code].some(([first, second]) => first.some(a => second.some(b => a + b === name))), name);
  }
});

// The database refuses any other name, so a word changed in only one place would keep players out of the ranking.
test('the database knows the same names', () => {
  const sql = readFileSync(new URL('../database/ranking.sql', import.meta.url), 'utf8');
  const lists = [...sql.matchAll(/string_to_array\('([^']+)'/g)].map(m => m[1].split(' '));
  assert.deepEqual(lists, Object.values(NAMES).flat(2));
});

// Everything here is public. The other keys of the project open the whole database.
test('only the key made to be public is in the game', () => {
  if (DATABASE) assert.ok(/^https:\/\/[a-z]+\.supabase\.co$/.test(DATABASE.url) && DATABASE.key.startsWith('sb_publishable_'));
});

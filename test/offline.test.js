import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gameFiles, stamped } from '../tools/release.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// Without this, players would keep the old release: their devices only accept files that match the list.
test('sw.js lists every game file as it is now', () => {
  assert.ok(read('sw.js') === stamped(), 'The game changed since the last release. Run: npm run release');
});

test('the list has the pages, the scripts, the styles and the icons', () => {
  const files = gameFiles();
  for (const f of ['index.html', 'pt/index.html', 'pt/privacidade/index.html', 'art/home.svg', 'css/site.css', 'manifest.webmanifest', 'css/game.css', 'js/main.js', 'js/lang/pt.js', 'js/questions/en/level4.js', 'icons/icon-192.png']) assert.ok(files.includes(f), f);
  for (const f of files) assert.ok(read('sw.js').includes(`'${f.replace(/^index\.html$/, './').replace(/index\.html$/, '')}': '`), f); // a page is asked for by its folder
});

test('text files use the same line endings that are published', () => {
  for (const f of gameFiles()) if (!f.endsWith('.png')) assert.ok(!read(f).includes('\r'), `${f} has Windows line endings, so its fingerprint would not match`);
});

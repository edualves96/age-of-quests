// Writes the list of game files, with a fingerprint of each, into sw.js. Run it before publishing: npm run release
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const worker = join(root, 'sw.js');
const MARKED = /(\/\* Written by "npm run release".*\*\/\n)[\s\S]*?(\/\* End of the written part\. \*\/)/;

const hash = data => createHash('sha256').update(data).digest('hex').slice(0, 16);

export function gameFiles() {
  const inside = ['css', 'js', 'icons'].flatMap(dir => readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
    .filter(f => f.isFile()).map(f => relative(root, join(f.parentPath, f.name)).replaceAll('\\', '/')));
  return ['index.html', 'manifest.webmanifest', 'manifest.pt.webmanifest', ...inside.sort()];
}

// What sw.js should say for the files as they are now.
export function stamped() {
  const files = gameFiles().map(f => [f, hash(readFileSync(join(root, f)))]);
  files.unshift(['./', files[0][1]]); // the address of the game itself serves index.html
  const list = files.map(([f, h]) => `  '${f}': '${h}',\n`).join('');
  return readFileSync(worker, 'utf8').replace(MARKED, (_, top, end) => `${top}const RELEASE = '${hash(list)}';\nconst FILES = {\n${list}};\n${end}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const text = stamped(), changed = text !== readFileSync(worker, 'utf8');
  if (changed) writeFileSync(worker, text);
  console.log(`Release ${text.match(/RELEASE = '(\w+)'/)[1]}${changed ? '' : ' (nothing changed)'}`);
}

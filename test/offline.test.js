import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const listed = [...readFileSync(new URL('sw.js', root), 'utf8').match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);

test('every file saved for offline play exists', () => {
  for (const f of listed) assert.ok(existsSync(new URL(f, root)), f);
});

test('every script, style and icon is saved for offline play', () => {
  for (const dir of ['js', 'css', 'icons']) for (const f of readdirSync(new URL(dir, root), { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue;
    const path = relative(fileURLToPath(root), join(f.parentPath, f.name)).replaceAll('\\', '/');
    assert.ok(listed.includes(path), path);
  }
});

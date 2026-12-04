/*---
id: T-G9a
guid: 24730c77-e9c5-4b7f-94b0-239796d62f1e
verifies: [03cebd66-1470-4621-a976-cacee619758c]
---*/
// Pass criterion: dist holds compiled .js and no TypeScript, 13-source is TypeScript with erasable syntax only.
// Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..', '..');
const all = (dir: string) => readdirSync(dir, { recursive: true, encoding: 'utf8' });

test('dist is compiled .js and the source is erasable TypeScript', () => {
  assert.ok(existsSync(join(pkg, 'dist')), 'dist exists');
  assert.ok(all(join(pkg, 'dist')).some((f) => f.endsWith('.js')), 'dist holds compiled code');
  assert.deepEqual(all(join(pkg, 'dist')).filter((f) => /\.(c|m)?ts$/.test(f)), []);
  const source = join(pkg, '13-source');
  assert.ok(existsSync(source), '13-source exists');
  for (const f of all(source).filter((f) => f.endsWith('.ts'))) {
    const text = readFileSync(join(source, f), 'utf8');
    assert.doesNotMatch(text, /^\s*(export\s+)?(const\s+)?(enum|namespace)\s/m, `${f} uses erasable syntax only`);
    assert.doesNotMatch(text, /constructor\s*\([^)]*\b(public|private|protected|readonly)\s/, `${f} has no parameter properties`);
  }
});

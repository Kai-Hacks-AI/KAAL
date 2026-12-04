/*---
id: T-NFR6
guid: 24730c77-e9c5-4b7f-94b0-239796d62f1e
verifies: [b8d87d73-3604-46a0-a57b-e7109ea33090, c7230f8e-5df7-4b53-9ad4-43c8dcdad5e3]
---*/
// Pass criterion: dist holds compiled .js and no TypeScript, 13-source is TypeScript with erasable syntax only.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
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

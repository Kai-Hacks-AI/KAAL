/*---
id: TC63
guid: 818ba3c5-5aa9-472d-bf2f-7617257e0c4f
verifies: [83e66c0b-dc32-40b0-a584-7b628c5d4dc0]
---*/
// Change Case of CHG19: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const readme = readFileSync(new URL('README.md', root), 'utf8');
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');
const names = [...index.matchAll(/export \{([^}]+)\}/g)].flatMap((m) => m[1].split(',').map((s) => s.replace(/\btype\b/, '').trim()).filter(Boolean));

test('TC63 verifies GAP2: the README names every public export', () => {
  assert.ok(names.length > 0);
  const missing = names.filter((name) => !new RegExp('\\b' + name + '\\b').test(readme));
  assert.deepEqual(missing, []);
});

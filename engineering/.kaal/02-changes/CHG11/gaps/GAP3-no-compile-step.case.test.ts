/*---
id: TC27
guid: 75ddae6f-f89c-44f2-aa4e-0e64311f14d9
verifies: [a129ae0b-5a6c-4baa-a4df-6cfa5c6345e2]
---*/
// Change Case of CHG11: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const src = (f: string) => readFileSync(new URL(f, dir), 'utf8');

test('GAP3: each package is compiled before it is observed, a failed compile is UNKNOWN, CI never packs', () => {
  const y = src('kaal-tests.yml');
  const compile = y.indexOf('compile-package.mjs');
  const observe = y.indexOf('kaal-tests.mjs');
  assert.ok(compile > -1 && observe > compile, 'compile comes before observe');
  assert.match(y, /compile failed[^\n]*UNKNOWN|UNKNOWN[^\n]*compile/i);
  assert.doesNotMatch(y, /kaal-packages\s+(pack|ship)|npm pack|npm publish/);
});

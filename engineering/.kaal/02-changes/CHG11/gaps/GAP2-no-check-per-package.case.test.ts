/*---
id: TC26
guid: 516f1528-6c7e-4c32-9f06-2532dc69a7d5
verifies: [f8b87d2a-653b-43ac-a882-da0825910227]
---*/
// Change Case of CHG11: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const src = (f: string) => readFileSync(new URL(f, dir), 'utf8');

test('GAP2: one check per package and one required aggregator', () => {
  const y = src('kaal-tests.yml');
  const c = src('kaal-controls.yml');
  assert.match(y, /name:\s*verify package \$\{\{\s*matrix\./);
  assert.match(y, /strategy:[\s\S]*matrix:/);
  assert.doesNotMatch(y, /name:\s*check packages|check debt/, 'TESTS judges nothing');
  assert.match(c, /name:\s*check packages\b/);
  assert.match(c, /debt-check\.mjs/, 'the judgement is CONTROLS\', composed, not duplicated');
  assert.match(c, /if:\s*\$\{\{\s*always\(\)\s*\}\}/, 'the aggregator runs even when an entry fails');
  assert.match(c, /needs\.[^\n]*result|toJSON\(needs\)/, 'it reads every entry result, a skipped or cancelled entry is not a pass');
});

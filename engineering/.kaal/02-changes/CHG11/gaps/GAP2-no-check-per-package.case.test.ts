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

test('GAP2: workflows by governed domain, jobs named for what they verify or check, no chain between families', () => {
  const t = src('kaal-tests.yml'), c = src('kaal-controls.yml');
  assert.match(t, /name:\s*verify Test Case standard\b/);
  assert.match(t, /check-test-cases/, 'TESTS verifies its own standard with its own command');
  assert.doesNotMatch(t, /kaal-tests\.mjs['"]?\s+verify/, 'KAAL tests does not run every package Case');
  assert.match(c, /name:\s*check undeclared debt\b/);
  assert.match(c, /debt-check\.mjs/, 'the judgement is CONTROLS\', composed, not duplicated');
  assert.doesNotMatch(t, /debt-check|check debt/, 'TESTS judges nothing');
  for (const f of readdirSync(dir).filter((x) => /\.ya?ml$/.test(x))) {
    const y = src(f);
    assert.doesNotMatch(y, /workflow_call|workflow_run/, `${f} is not chained to another workflow`);
    assert.doesNotMatch(y, /name:\s*check packages\b/, 'there is no generic check packages');
  }
});

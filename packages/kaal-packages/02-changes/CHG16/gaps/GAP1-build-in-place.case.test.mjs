/*---
id: TC33
guid: 60e38b1a-3b57-4e44-ba51-9efb464fc3d7
verifies: [66850c5b-ef67-4988-83e4-8889125b02e2]
---*/
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup, target } from '../../../11-requirements/fixtures/pick-pack.mjs';

// The contract belongs to SHARES; without the library this observation is UNKNOWN (skipped), never GREEN.
let shares;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}
const resultOf = run => JSON.parse(run.stdout.trim().split('\n').pop());

test('TC33 verifies CHG16/GAP1: build emits the declared output in place, cleaned each run, and reports a conforming result', { skip: !shares }, context => {
  const { work, command } = setup(context);
  const source = target(work, 'in-place');
  mkdirSync(join(source, 'runtime'));
  writeFileSync(join(source, 'runtime', 'stale.js'), 'stale\n');
  const run = command('build', source);
  const result = resultOf(run);
  assert.deepEqual(shares.problemsOf(result), []);
  assert.equal(run.status, shares.exitCodeOf(result));
  assert.equal(run.status, 0, run.stderr || run.stdout);
  assert.match(readFileSync(join(source, 'runtime', 'index.js'), 'utf8'), /compiled fixture|message/);
  assert.ok(existsSync(join(source, 'runtime', 'message.js')), 'the declared output is emitted');
  assert.ok(!existsSync(join(source, 'runtime', 'stale.js')), 'the output is cleaned before it is rebuilt');
  assert.ok(!existsSync(join(source, 'pick.json')), 'no receipt is written');
});

test('TC33 verifies CHG16/GAP1: build keeps Pick\'s refusals and leaves no output when it cannot build', { skip: !shares }, context => {
  const { work, command } = setup(context);
  const missing = command('build', target(work, 'missing-toolchain'), '--compiler', join(work, 'no-such-toolchain'));
  assert.notEqual(missing.status, 0, 'a missing toolchain is no success');
  assert.ok(!existsSync(join(work, 'missing-toolchain', 'runtime')), 'no output is left');
  const undeclared = command('build', join(work, 'no-such-package'));
  assert.equal(undeclared.status, shares.exitCodeOf(resultOf(undeclared)), 'a misuse is a conforming result');
  assert.notEqual(undeclared.status, 0);
});

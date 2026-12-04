/*---
id: T-INT1
guid: 25807c26-b822-4dc8-a88c-2172a913ad0d
verifies: [c7230f8e-5df7-4b53-9ad4-43c8dcdad5e3, 15a09874-42d6-4271-95a8-1aa497de850f]
---*/
// Pass criterion: A recorded paired eval of the kaal-tests Skill exists, with a definition, a with-skill and a without-skill run, each with agent, model, runtime and digest.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..', '..');
test('the Skill eval is recorded', () => {
  const root = join(pkg, '20-learnings', 'rehearsals');
  assert.ok(existsSync(root), 'rehearsals exist');
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' });
  assert.ok(files.some((f) => f.endsWith('evals.json')), 'a definition exists');
  const runs = files.filter((f) => f.endsWith('run.json'));
  assert.ok(runs.some((f) => f.includes('with-skill')) && runs.some((f) => f.includes('without-skill')), 'both arms');
  for (const f of runs) {
    const run = JSON.parse(readFileSync(join(root, f), 'utf8'));
    for (const k of ['agent', 'model', 'runtime', 'digest']) assert.ok(run[k], `${f} records ${k}`);
  }
});

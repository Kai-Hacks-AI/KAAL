/*---
id: T-G10
guid: 25807c26-b822-4dc8-a88c-2172a913ad0d
verifies: [43f68164-b757-41d4-8f36-bce4ff3e8c0e]
---*/
// Pass criterion: A recorded paired eval of the kaal-tests Skill exists, with a definition, a with-skill and a without-skill run, each with agent, model, runtime and digest.
// Written first and RED: nothing implements it yet.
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

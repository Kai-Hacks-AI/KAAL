/*---
id: T-B4
guid: 9da7b8a8-6908-4a72-ba2c-a1d5dfc32169
verifies: [561a6d26-ed86-4a20-8112-8ee8b7c4171e, ad015fdf-2be2-4b16-ab5f-7c46ef964e02]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// The block is dumb; this Case is its evidence. RED while the need is unmet. It passes when: An eval `RH<n>` (definition plus runs) can be run and its records kept under `20-learnings/rehearsals/`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const repo = join(pkg, '..', '..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test('B4: an eval RH<n> has a definition and a recorded run with agent, model, runtime and digest', () => {
  const root = join(pkg, '20-learnings', 'rehearsals');
  assert.ok(existsSync(root), '20-learnings/rehearsals exists');
  const runs = files(root).filter((f) => f.endsWith('run.json'));
  assert.ok(runs.length > 0, 'a run is recorded');
  for (const file of runs) {
    const run = JSON.parse(readFileSync(file, 'utf8'));
    for (const field of ['agent', 'model', 'runtime', 'digest']) assert.ok(run[field], `${file} records ${field}`);
  }
  assert.ok(files(root).some((f) => f.endsWith('evals.json')), 'the eval definition exists');
});

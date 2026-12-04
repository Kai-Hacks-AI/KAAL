/*---
id: T-B4
guid: 62a05af8-fab5-4bc7-8d07-3eb497b68690
verifies: [c99dd481-873f-4242-9a47-978af699f762, f6cde729-33cb-4ea1-ab1c-491941284b6e]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// RED while the need is unmet. Met when: An eval `RH<n>` (definition plus runs) can be run and its records kept under `20-learnings/rehearsals/`.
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

/*---
id: T-B4
guid: 33e296d1-4ed6-4523-b332-0c567dea07e6
verifies: [f7621a29-02e1-4a6b-94fa-b9c6f33d4e0e]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// RED while the block is unmet: it checks exactly the block's "Met when".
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
  const runs = files(root).filter((f) => f.endsWith(`${'run.json'}`));
  assert.ok(runs.length > 0, 'a run is recorded');
  for (const file of runs) {
    const run = JSON.parse(readFileSync(file, 'utf8'));
    for (const field of ['agent', 'model', 'runtime', 'digest']) assert.ok(run[field], `${file} records ${field}`);
  }
  assert.ok(files(root).some((f) => f.endsWith('evals.json')), 'the eval definition exists');
});

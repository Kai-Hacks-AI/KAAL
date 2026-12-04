/*---
id: T-B4
guid: 33e296d1-4ed6-4523-b332-0c567dea07e6
verifies: [f7621a29-02e1-4a6b-94fa-b9c6f33d4e0e]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks exactly the need the block declares; whether the need is open is this Case's outcome.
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

test('B4: the method exists, shown by a fixture rehearsal whose runs record agent, model, runtime and digest', () => {
  const guides = join(repo, 'packages', 'kaal-guides');
  assert.ok(existsSync(guides), 'the method owner has a package');
  const all = files(guides).filter((f) => !f.includes('node_modules'));
  assert.ok(all.some((f) => f.endsWith('evals.json')), 'an eval definition exists');
  const runs = all.filter((f) => f.endsWith('run.json'));
  assert.ok(runs.length >= 2, 'a with-skill and a without-skill run are recorded');
  for (const file of runs) {
    const run = JSON.parse(readFileSync(file, 'utf8'));
    for (const field of ['agent', 'model', 'runtime', 'digest']) assert.ok(run[field], `${file} records ${field}`);
  }
});

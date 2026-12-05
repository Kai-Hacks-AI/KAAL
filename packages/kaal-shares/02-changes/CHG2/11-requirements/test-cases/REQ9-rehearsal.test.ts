/*---
id: TC310
guid: a2809f87-1ad0-4676-a047-b05c646ab834
verifies: [a9f42b7b-52f1-4647-82a8-a3737c38eebb]
---*/
// Target Case, RED until the DO ships the eval definition and a recorded rehearsal run. It checks recorded observation, not wording.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { skillDir } from './support.ts';

const pkg = join(import.meta.dirname, '..', '..', '..', '..');

test('REQ9: the Skill ships an eval definition covering positive and negative outcomes', () => {
  const dir = skillDir();
  const file = dir && join(dir, 'evals', 'evals.json');
  assert.ok(file && existsSync(file), 'evals/evals.json ships with the Skill');
  const def = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(def.skill_name, 'kaal-shares');
  assert.ok(Array.isArray(def.evals) && def.evals.length >= 4, 'at least one eval each for PASS, FAIL, UNKNOWN and ERROR');
  for (const e of def.evals) {
    assert.ok(typeof e.prompt === 'string' && e.prompt.length > 0, 'each eval has a prompt');
    assert.ok(Array.isArray(e.assertions) && e.assertions.length > 0, 'each eval has checkable assertions');
  }
  const text = JSON.stringify(def);
  for (const word of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) assert.ok(text.includes(word), word + ' is covered');
});

test('REQ9: a rehearsal run is recorded with observed evidence', () => {
  const root = join(pkg, '20-learnings', 'rehearsals');
  assert.ok(existsSync(root), '20-learnings/rehearsals exists');
  const runs: any[] = [];
  for (const rh of readdirSync(root)) {
    const runsDir = join(root, rh, 'runs');
    if (!existsSync(runsDir)) continue;
    for (const r of readdirSync(runsDir)) {
      const f = join(runsDir, r, 'run.json');
      if (existsSync(f)) runs.push(JSON.parse(readFileSync(f, 'utf8')));
    }
  }
  assert.ok(runs.length > 0, 'at least one run.json is recorded');
  const run = runs[0];
  assert.ok(run.definition, 'the run names the definition');
  assert.ok(run.skill?.version && run.skill?.digest, 'the run names the exact Skill (version and digest)');
  assert.ok(Array.isArray(run.evals) && run.evals.length > 0, 'the run records per-eval results');
  for (const e of run.evals) for (const a of e.assertions ?? []) assert.ok(['PASS', 'FAIL', 'UNKNOWN'].includes(a.outcome), 'each assertion has an observed outcome, never defaulted');
  assert.ok(run.evals.some((e: any) => /FAIL|UNKNOWN|ERROR/.test(e.expected ?? '')), 'at least one negative outcome was exercised');
});

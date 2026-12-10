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
import { createHash } from 'node:crypto';
import { skillDir } from './skill-support.ts';

function digestOf(dir: string): string {
  const h = createHash('sha256');
  for (const f of readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort()) {
    try { h.update(f + '\0' + readFileSync(join(dir, f))); } catch { /* directories carry no content */ }
  }
  return h.digest('hex');
}
const pkg = join(import.meta.dirname, '..');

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
  const runs: { name: string; run: any }[] = [];
  for (const rh of readdirSync(root)) {
    const runsDir = join(root, rh, 'runs');
    if (!existsSync(runsDir)) continue;
    for (const r of readdirSync(runsDir)) {
      const f = join(runsDir, r, 'run.json');
      if (existsSync(f)) runs.push({ name: rh + '/' + r, run: JSON.parse(readFileSync(f, 'utf8')) });
    }
  }
  assert.ok(runs.length > 0, 'at least one run.json is recorded');
  // Earlier runs are kept as history, untouched: each must name its definition and exact Skill and carry observed evidence.
  for (const { name, run } of runs.filter(r => r.name.startsWith('RH1/'))) {
    assert.ok(run.definition, 'the run names the definition');
    assert.ok(run.skill?.version && run.skill?.digest, 'the run names the exact Skill (version and digest)');
    assert.ok(Array.isArray(run.evals) && run.evals.length > 0, 'the run records per-eval results');
    for (const e of run.evals) for (const a of e.assertions ?? []) assert.ok(['PASS', 'FAIL', 'UNKNOWN'].includes(a.outcome), 'each assertion has an observed outcome, never defaulted');
  }
  // The latest run by name is the one bound to the actual shipped Skill and definition.
  const rhRuns = runs.filter(r => r.name.startsWith('RH1/')).sort((x, y) => x.name.localeCompare(y.name));
  const run = rhRuns[rhRuns.length - 1].run;
  const dir = skillDir()!;
  assert.equal(run.skill.digest, digestOf(dir), 'the latest run is bound to the actual shipped Skill');
  assert.equal(run.definitionDigest, createHash('sha256').update(readFileSync(join(dir, 'evals', 'evals.json'))).digest('hex'), 'the latest run is bound to the shipped definition');
  for (const outcome of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) {
    const ok = run.evals.some((e: any) => e.expected === outcome && e.assertions.length > 0 && e.assertions.every((a: any) => a.outcome === 'PASS'));
    assert.ok(ok, 'an eval expecting ' + outcome + ' has all its assertions observed PASS');
  }
});

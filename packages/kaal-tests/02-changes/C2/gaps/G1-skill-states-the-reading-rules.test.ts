/*---
id: TC37
guid: fe15eb91-9246-4699-b10a-02b6b26193fe
verifies: [ad10763c-6a2d-4318-b918-9a6d0639037b]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C2.
// It reads the retained eval run and never the wording of the Skill.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const runs = join(pkg, '20-learnings', 'rehearsals', 'RH0', 'runs');
const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'));

test('G1: with the Skill, the agent reads the frozen key correctly', () => {
  const key = json(join(runs, '261204-02', 'run.json')).key as Record<string, string>;
  const latest = readdirSync(runs).filter((d) => /^\d{6}-\d{2}$/.test(d) && existsSync(join(runs, d, 'run.json')) && json(join(runs, d, 'run.json')).arms?.['B-skill']?.report && json(join(runs, d, 'run.json')).skill?.sha256).sort().pop()!;
  assert.ok(latest, 'a re-run with the Skill is retained');
  const run = json(join(runs, latest, 'run.json'));
  for (const field of ['agent', 'model', 'runtime']) assert.ok(run[field], `the run records ${field}`);
  const skill = readFileSync(join(pkg, '13-source', 'skills', 'kaal-tests', 'SKILL.md'));
  assert.equal(String(run.skill?.sha256), createHash('sha256').update(skill).digest('hex'), 'the run used this version of the Skill');
  const report = json(join(runs, latest, run.arms['B-skill'].report));
  for (const [name, expected] of Object.entries(key)) {
    if (name === 'suitePassing') continue;
    const file = report.files.find((f: any) => f.file.includes(`/${name}-`));
    assert.ok(file, `${name} is reported`);
    assert.equal(file.outcome, expected.split(',')[0], `${name} outcome`);
    if (/complete false/.test(expected)) assert.equal(file.runComplete, false, `${name} is not complete`);
  }
  assert.equal(report.suitePassing, key.suitePassing);
});

/*---
id: SELF1
guid: 5e0c7f52-8d1a-4a39-b6c4-2f7a9d3e1b68
---*/
// The self-check Test Cases the Skill ships (REQ14): they run on the deployed Skill alone and show that the command starts, judges a
// valid Skill PASS, an invalid one FAIL, a missing location ERROR, and that its result conforms to the SHARES contract.
// They read no source tree and run no other Test Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { interpretRun } from '@kaihacksai/kaal-shares';

const skill = join(import.meta.dirname, '..');
const script = join(skill, 'scripts', import.meta.filename.endsWith('.ts') ? 'kaal-guides.ts' : 'kaal-guides.js');
const run = (...args: string[]) => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  const last = r.stdout.trim().split('\n').pop() ?? '';
  let result: any; try { result = JSON.parse(last); } catch { result = undefined; }
  return { code: r.status, out: r.stdout, result };
};
// Conformance is the authoritative SHARES judgement of a run: one conforming result on the last line and the exit code it requires.
const conforms = (r: { out: string; code: number | null }) => {
  const reported = interpretRun({ stdout: r.out, exit: r.code, kind: 'deterministic' });
  assert.equal(reported.invocation, 'REPORTED', reported.problems.join('; '));
  assert.equal(reported.result?.tool, 'kaal-guides');
  return reported;
};

test('SELF1: the command starts and prints its help', () => {
  const r = run('help');
  assert.equal(r.code, 0);
  assert.ok(r.out.includes('kaal-guides verify skill'));
});

// A copy of this very Skill, under the name its folder must carry, is a valid Skill; a folder without SKILL.md is not.
test('SELF1: a valid Skill is judged PASS with a conforming result', () => {
  const root = mkdtempSync(join(tmpdir(), 'self-valid-'));
  const copy = join(root, 'kaal-guides');
  cpSync(skill, copy, { recursive: true, filter: (source) => !/[\\/](cases|node_modules)$/.test(source) });
  const approved = join(root, 'approved.json');
  writeFileSync(approved, JSON.stringify({ approved: ['MIT'] })); // the consumer's own list of approved licences
  const r = run('verify', 'skill', copy, '--approved-licences', approved);
  assert.equal(conforms(r).outcome, 'PASS', JSON.stringify(r.result));
  assert.equal(r.code, 0);
});

test('SELF1: an invalid Skill is judged FAIL', () => {
  const root = mkdtempSync(join(tmpdir(), 'self-invalid-'));
  const bad = join(root, 'bad');
  mkdirSync(bad);
  writeFileSync(join(bad, 'SKILL.md'), '---\nname: wrong-name\n---\n');
  const r = run('verify', 'skill', bad);
  assert.equal(conforms(r).outcome, 'FAIL', JSON.stringify(r.result));
  assert.equal(r.code, 1);
});

test('SELF1: a location that does not exist is an ERROR result, never PASS', () => {
  const r = run('verify', 'skill', join(tmpdir(), 'self-no-such-location'));
  assert.equal(conforms(r).outcome, 'ERROR');
  assert.equal(r.result.execution, 'ERROR');
  assert.equal(r.code, 3);
});

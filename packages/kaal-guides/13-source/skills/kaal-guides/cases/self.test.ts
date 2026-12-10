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

const skill = join(import.meta.dirname, '..');
const script = join(skill, 'scripts', import.meta.filename.endsWith('.ts') ? 'kaal-guides.ts' : 'kaal-guides.js');
const run = (...args: string[]) => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  const last = r.stdout.trim().split('\n').pop() ?? '';
  let result: any; try { result = JSON.parse(last); } catch { result = undefined; }
  return { code: r.status, out: r.stdout, result };
};
const conforms = (result: any) => {
  assert.equal(result?.schema, 'kaal-shares/result@1', JSON.stringify(result));
  assert.equal(result.tool, 'kaal-guides');
  assert.ok(['COMPLETED', 'ERROR'].includes(result.execution));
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
  const r = run('verify', 'skill', copy);
  conforms(r.result);
  assert.equal(r.result.outcome, 'PASS', JSON.stringify(r.result));
  assert.equal(r.code, 0);
});

test('SELF1: an invalid Skill is judged FAIL', () => {
  const root = mkdtempSync(join(tmpdir(), 'self-invalid-'));
  const bad = join(root, 'bad');
  mkdirSync(bad);
  writeFileSync(join(bad, 'SKILL.md'), '---\nname: wrong-name\n---\n');
  const r = run('verify', 'skill', bad);
  conforms(r.result);
  assert.equal(r.result.outcome, 'FAIL', JSON.stringify(r.result));
  assert.equal(r.code, 1);
});

test('SELF1: a location that does not exist is an ERROR result, never PASS', () => {
  const r = run('verify', 'skill', join(tmpdir(), 'self-no-such-location'));
  conforms(r.result);
  assert.equal(r.result.execution, 'ERROR');
  assert.equal(r.code, 3);
});

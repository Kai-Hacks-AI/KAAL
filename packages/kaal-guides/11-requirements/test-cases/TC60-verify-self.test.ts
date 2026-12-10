/*---
id: TC60
guid: b4a8e2d1-6c3f-4f57-9a0e-7d15c8b2e946
verifies: [14c11125-81f3-4518-a96d-de40b3dcb8cb]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from './fixtures/built.ts';
import { conformance, lastResult, run } from './fixtures/command.ts';

test('REQ14: the built Skill ships its self-check Test Cases', () => {
  assert.ok(existsSync(join(builtSkill(), 'cases', 'self.test.js')));
});

test('REQ14: verify self is PASS, exit 0, with every expected Test Case counted and a conforming result', (context) => {
  const r = run(['verify', 'self']);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result));
  assert.equal(r.status, 0);
  const detail = result?.detail as { expected: number; passed: number; missing: number; skipped: number };
  assert.ok(detail.expected > 0 && detail.passed >= detail.expected && detail.missing === 0 && detail.skipped === 0, JSON.stringify(detail));
  const c = conformance(r);
  if (!c) return context.todo('UNKNOWN: kaal-shares verify result is not available');
  assert.equal(c.result?.outcome, 'PASS');
});

test('REQ14: help names verify self', () => {
  assert.ok(run(['help']).stdout.includes('verify self'));
});

// Incomplete execution is missing evidence, never PASS; an observed failure is FAIL. Each runs on a placed copy of the built Skill.
function selfRun(edit: (text: string) => string) {
  const parent = mkdtempSync(join(tmpdir(), 'tc60-'));
  const copy = join(parent, 'kaal-guides');
  cpSync(builtSkill(), copy, { recursive: true });
  const packages = join(dirname(builtSkill()), '..', 'node_modules');
  symlinkSync(existsSync(packages) ? packages : new URL('../../node_modules', import.meta.url).pathname, join(parent, 'node_modules'));
  const file = join(copy, 'cases', 'self.test.js');
  writeFileSync(file, edit(readFileSync(file, 'utf8')));
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(copy, 'scripts', 'kaal-guides.js'), 'verify', 'self'], { encoding: 'utf8', env });
  return { status: r.status, result: lastResult(r.stdout) };
}
const FIRST = "test('SELF1: the command starts and prints its help', ";

test('REQ14: an expected Test Case marked todo is UNKNOWN, never PASS', () => {
  const r = selfRun((t) => t.replace(FIRST, FIRST + '{ todo: true }, '));
  assert.equal(r.result?.outcome, 'UNKNOWN', JSON.stringify(r.result));
  assert.equal(r.status, 2);
});

test('REQ14: a runner that ends abnormally with no observed failure is UNKNOWN, never PASS', () => {
  const r = selfRun((t) => t + "\nprocess.on('exit', () => { process.exitCode = 1; });\n");
  assert.equal(r.result?.outcome, 'UNKNOWN', JSON.stringify(r.result));
  assert.equal(r.status, 2);
});

test('REQ14: an expected Test Case that fails is FAIL, never UNKNOWN', () => {
  const r = selfRun((t) => t.replace(FIRST + "() => {", FIRST + "() => {\n  throw new Error('observed failure');"));
  assert.equal(r.result?.outcome, 'FAIL', JSON.stringify(r.result));
  assert.equal(r.status, 1);
});

/*---
id: TC59
guid: 14c627dc-5889-4004-892b-99fead507d53
verifies: [ff3a430c-b074-40bc-a0fc-9ad44221d4e7]
---*/
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

// A copy of the built Skill sits in a throwaway folder, as a placed Skill does. The command imports SHARES, which the installed package
// resolves from its own node_modules, so the copy gets that folder linked beside it (the shipped self-check of CHANGES does the same).
function placedCopy(): string {
  const parent = mkdtempSync(join(tmpdir(), 'guides-self-'));
  const copy = join(parent, 'kaal-guides');
  cpSync(builtSkill(), copy, { recursive: true });
  const packages = join(dirname(builtSkill()), '..', 'node_modules');
  symlinkSync(existsSync(packages) ? packages : new URL('../../../node_modules', import.meta.url).pathname, join(parent, 'node_modules'));
  return copy;
}
import { run, lastResult, conformance } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

test('GAP1: verify self passes on the built Skill with a conforming result', (context) => {
  const r = run(['verify', 'self']);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result));
  assert.equal(r.status, 0);
  const c = conformance(r);
  if (!c) return context.todo('UNKNOWN: kaal-shares verify result is not available');
  assert.equal(c.result?.outcome, 'PASS');
});

test('GAP1: a missing self Test Case file is UNKNOWN, never PASS', () => {
  const copy = placedCopy();
  const cases = join(copy, 'cases');
  for (const f of readdirSync(cases).filter((n) => /\.test\.js$/.test(n))) rmSync(join(cases, f));
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(copy, 'scripts', 'kaal-guides.js'), 'verify', 'self'], { encoding: 'utf8', env });
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  assert.notEqual(result?.outcome, 'PASS');
  assert.equal(r.status, 2, 'UNKNOWN exits 2');
});

test('GAP1: one expected Test Case missing while the file is present is UNKNOWN, never PASS', () => {
  const copy = placedCopy();
  const file = join(copy, 'cases', 'self.test.js');
  assert.ok(existsSync(file), 'the built Skill ships its self Test Case file');
  const text = readFileSync(file, 'utf8');
  assert.match(text, /test\('SELF\d*: /, 'the file holds the expected Test Cases');
  // One expected Test Case is renamed away: the file runs ok, but that expected title is absent from the results.
  writeFileSync(file, text.replace(/test\('SELF(\d*): /, "test('RENAMED$1: "));
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(copy, 'scripts', 'kaal-guides.js'), 'verify', 'self'], { encoding: 'utf8', env });
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  assert.notEqual(result?.outcome, 'PASS');
  assert.equal(result?.outcome, 'UNKNOWN', JSON.stringify(result));
  assert.equal(r.status, 2);
});

// Incomplete execution is missing evidence, never PASS; an observed failure is FAIL (amendment 2).
function selfRun(edit: (text: string) => string) {
  const copy = placedCopy();
  const file = join(copy, 'cases', 'self.test.js');
  writeFileSync(file, edit(readFileSync(file, 'utf8')));
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(copy, 'scripts', 'kaal-guides.js'), 'verify', 'self'], { encoding: 'utf8', env });
  return { status: r.status, result: lastResult(r.stdout) };
}

test('GAP1: an expected Test Case marked todo is UNKNOWN, never PASS', () => {
  const r = selfRun((t) => t.replace("test('SELF1: the command starts and prints its help', ", "test('SELF1: the command starts and prints its help', { todo: true }, "));
  assert.equal(r.result?.execution, 'COMPLETED', JSON.stringify(r.result));
  assert.equal(r.result?.outcome, 'UNKNOWN', JSON.stringify(r.result));
  assert.equal(r.status, 2);
});

test('GAP1: a runner that ends abnormally with no observed failure is UNKNOWN, never PASS', () => {
  const r = selfRun((t) => t + "\nprocess.on('exit', () => { process.exitCode = 1; });\n");
  assert.equal(r.result?.execution, 'COMPLETED', JSON.stringify(r.result));
  assert.equal(r.result?.outcome, 'UNKNOWN', JSON.stringify(r.result));
  assert.equal(r.status, 2);
});

test('GAP1: an expected Test Case that fails is FAIL, never UNKNOWN', () => {
  const r = selfRun((t) => t.replace("test('SELF1: the command starts and prints its help', () => {", "test('SELF1: the command starts and prints its help', () => {\n  throw new Error('observed failure');"));
  assert.equal(r.result?.outcome, 'FAIL', JSON.stringify(r.result));
  assert.equal(r.status, 1);
});

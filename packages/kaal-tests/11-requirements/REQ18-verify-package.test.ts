/*---
id: TC59
guid: 53cc4845-aad2-4087-8b09-a36cd367dc88
verifies: [2296df8e-38aa-427c-ac33-483d8199985c]
---*/
// Pass criterion: for a package with a passing, a failing and a throwing Case, a test file without frontmatter, and for an empty package, `verify <package-dir>` prints one observer@1 report with each Case's outcome and an incomplete report where a Case is UNKNOWN or none is found.
// Target Case: it lives in the enduring solution, outlives the Change. Written first and RED: `verify` does not exist yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));
const REQ = 'aaaaaaaa-0000-4000-8000-0000000000e1';
const G = (n: number) => `eeeeeeee-0000-4000-8000-00000000010${n}`;
const head = (n: number) => `/*---\nid: TC${n}\nguid: ${G(n)}\nverifies: [${REQ}]\n---*/\nimport {test} from 'node:test';import a from 'node:assert/strict';\n`;

function verify(dir: string): any {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'verify', dir], { encoding: 'utf8', env });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}

test('verify <package-dir> verifies every Case in one report', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-pkg-'));
  writeFileSync(join(dir, 'pass.test.mjs'), head(1) + "test('ok',()=>{});\n");
  writeFileSync(join(dir, 'fail.test.mjs'), head(2) + "test('bad',()=>{a.equal(1,2);});\n");
  writeFileSync(join(dir, 'throw.test.mjs'), head(3) + "test('boom',()=>{throw new Error('x');});\n");
  writeFileSync(join(dir, 'plain.test.mjs'), "import {test} from 'node:test';test('not a Case',()=>{});\n");
  const report = verify(dir);
  assert.ok(report, 'a report is printed');
  assert.equal(report.schema, 'kaal-tests/observer@1');
  assert.deepEqual(report.cases, { [G(1)]: 'GREEN', [G(2)]: 'RED', [G(3)]: 'UNKNOWN' }, 'one outcome per Case, the plain test file is not a Case');
  assert.equal(report.execution[G(1)], 'succeeded');
  assert.equal(report.execution[G(3)], 'failed');
  assert.equal(report.complete, false, 'an UNKNOWN Case makes the report incomplete');
  assert.equal('verdict' in report || 'met' in report, false);
});

test('verify of a package with no Cases is incomplete and never a pass', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-empty-'));
  const report = verify(dir);
  assert.ok(report, 'a report is printed');
  assert.deepEqual(report.cases, {});
  assert.equal(report.complete, false);
});

test('a Case without a guid is reported by path as UNKNOWN and not-run', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-noguid-'));
  writeFileSync(join(dir, 'noguid.test.mjs'), `/*---\nid: TC9\nverifies: [${REQ}]\n---*/\nimport {test} from 'node:test';test('ok',()=>{});\n`);
  const report = verify(dir);
  assert.ok(report, 'a report is printed');
  const keys = Object.keys(report.cases);
  assert.equal(keys.length, 1);
  assert.match(keys[0], /noguid\.test\.mjs$/);
  assert.equal(report.cases[keys[0]], 'UNKNOWN');
  assert.equal(report.execution[keys[0]], 'not-run');
  assert.equal(report.complete, false);
});

test('two Case files with one guid are refused: UNKNOWN and not-run, neither overwrites the other', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-dup-'));
  writeFileSync(join(dir, 'a.test.mjs'), head(1) + "test('ok',()=>{});\n");
  writeFileSync(join(dir, 'b.test.mjs'), head(1) + "test('bad',()=>{a.equal(1,2);});\n");
  const report = verify(dir);
  assert.ok(report, 'a report is printed');
  assert.deepEqual(report.cases, { [G(1)]: 'UNKNOWN' }, 'neither GREEN nor RED survives');
  assert.equal(report.execution[G(1)], 'not-run');
  assert.equal(report.complete, false);
});

test('negative evidence is not incomplete evidence: GREEN and RED, both executed, is complete', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-neg-'));
  writeFileSync(join(dir, 'pass.test.mjs'), head(1) + "test('ok',()=>{});\n");
  writeFileSync(join(dir, 'fail.test.mjs'), head(2) + "test('bad',()=>{a.equal(1,2);});\n");
  const report = verify(dir);
  assert.ok(report, 'a report is printed');
  assert.deepEqual(report.cases, { [G(1)]: 'GREEN', [G(2)]: 'RED' });
  assert.deepEqual(report.execution, { [G(1)]: 'succeeded', [G(2)]: 'succeeded' });
  assert.equal(report.complete, true);
});

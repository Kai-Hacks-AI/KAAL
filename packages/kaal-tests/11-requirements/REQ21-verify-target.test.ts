/*---
id: TC65
guid: 22664665-b3e7-4170-be02-f246bee016ec
verifies: [311c123c-c212-4a8e-9add-be7cd36ddab7]
---*/
// Pass criterion: each Case in the report has the outcome and execution fact it gets alone from `verify <guid>`; `verify <folder>` holds only the Cases under that folder (the solution folder, one Change folder and the whole package differ as their folders do); two Cases that each wait for the other both finish, which only happens when they run concurrently; the report is in path order; an empty folder is an incomplete report.
// Target Case: it lives in the enduring solution, outlives the Change. Written first and RED: the Cases still run one after the other.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);
const REQ = 'aaaaaaaa-0000-4000-8000-0000000000c1';
const G = (n: number) => `eeeeeeee-0000-4000-8000-0000000002${String(n).padStart(2, '0')}`;
const head = (n: number) => `/*---\nid: TC${n}\nguid: ${G(n)}\nverifies: [${REQ}]\n---*/\nimport {test} from 'node:test';import a from 'node:assert/strict';import {existsSync,writeFileSync} from 'node:fs';\n`;

const root = mkdtempSync(join(tmpdir(), 'kaal-tests-target-'));
const solution = join(root, '11-requirements');
const change = join(root, '02-changes', 'CHG1');
for (const d of [solution, change]) mkdirSync(d, { recursive: true });
const meet = (n: number, mine: string, other: string) => head(n) + "test('meets', async () => { const d = process.env.KAAL_MARKS; writeFileSync(d + '/" + mine + "', ''); const end = Date.now() + 10000; while (!existsSync(d + '/" + other + "') && Date.now() < end) await new Promise((r) => setTimeout(r, 25)); a.ok(existsSync(d + '/" + other + "'), 'the other Case ran at the same time'); });\n";
writeFileSync(join(solution, 'a-first.test.mjs'), head(1) + "test('ok',()=>{});\n");
writeFileSync(join(solution, 'b-second.test.mjs'), head(2) + "test('ok',()=>{});\n");
writeFileSync(join(change, 'c-change.test.mjs'), head(3) + "test('bad',()=>{a.equal(1,2);});\n");

function verify(dir: string, extra: Record<string, string> = {}) {
  const env = { ...process.env, ...extra };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'verify', dir], { encoding: 'utf8', env });
  let report: any;
  try { report = JSON.parse(r.stdout); } catch { report = undefined; }
  return { report, status: r.status };
}

test('a target folder holds only the Cases under it', () => {
  const sol = verify(solution).report;
  assert.deepEqual(Object.keys(sol.cases).sort(), [G(1), G(2)], 'the Change Case is not in the solution scope');
  const chg = verify(change).report;
  assert.deepEqual(chg.cases, { [G(3)]: 'RED' }, 'only the Change Case, negative evidence that ran completely');
  assert.equal(chg.complete, true);
});

test('Cases that wait for each other (up to 10 s) both finish, because they run concurrently', () => {
  const pair = mkdtempSync(join(tmpdir(), 'kaal-tests-pair-'));
  const marks = join(pair, 'marks');
  mkdirSync(marks);
  writeFileSync(join(pair, 'a-first.test.mjs'), meet(4, 'one', 'two'));
  writeFileSync(join(pair, 'b-second.test.mjs'), meet(5, 'two', 'one'));
  const { report } = verify(pair, { KAAL_MARKS: marks });
  assert.deepEqual(report.cases, { [G(4)]: 'GREEN', [G(5)]: 'GREEN' });
  assert.equal(report.complete, true);
});

test('the report is in path order and the whole package holds all three', () => {
  const { report } = verify(root);
  assert.deepEqual(Object.keys(report.cases), [G(3), G(1), G(2)], 'path order: 02-changes before 11-requirements');
});

test('an empty folder is incomplete, never a pass', () => {
  const empty = join(root, 'empty');
  mkdirSync(empty);
  const { report, status } = verify(empty);
  assert.deepEqual(report.cases, {});
  assert.equal(report.complete, false);
  assert.notEqual(status, 0);
});

test('each Case has the outcome and execution fact it gets alone from verify <guid>', () => {
  const mixed = mkdtempSync(join(tmpdir(), 'kaal-tests-alone-'));
  writeFileSync(join(mixed, 'pass.test.mjs'), head(6) + "test('ok',()=>{});\n");
  writeFileSync(join(mixed, 'fail.test.mjs'), head(7) + "test('bad',()=>{a.equal(1,2);});\n");
  writeFileSync(join(mixed, 'throw.test.mjs'), head(8) + "test('boom',()=>{throw new Error('x');});\n");
  writeFileSync(join(mixed, 'skip.test.mjs'), head(9) + "test.skip('later',()=>{});test('ok',()=>{});\n");
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const whole = verify(mixed).report;
  assert.deepEqual(Object.keys(whole.cases).sort(), [6, 7, 8, 9].map(G).sort());
  for (const n of [6, 7, 8, 9]) {
    const alone = JSON.parse(spawnSync(process.execPath, [bin(), 'verify', G(n), mixed], { encoding: 'utf8', env }).stdout);
    assert.equal(whole.cases[G(n)], alone.cases[G(n)], `TC${n} outcome`);
    assert.equal(whole.execution[G(n)], alone.execution[G(n)], `TC${n} execution`);
  }
});

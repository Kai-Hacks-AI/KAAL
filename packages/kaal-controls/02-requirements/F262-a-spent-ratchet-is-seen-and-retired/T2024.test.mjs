// Case controls/T2024 tests: controls/F262
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const scripts = join(pkg, 'skills/kaal-controls/scripts');
export const id = 'controls/T2024';
export const tests = ['controls/F262'];
export const title = 'judgeSpent passes a retired or running ratchet, fails a spent one that is not retired with spent-not-retired and then preventive, gives UNKNOWN for anything unreadable, is pure and imports nothing, and the ratchet judges still pass a spent ratchet';
export async function run() {
  const file = join(scripts, 'spent-ratchet.mjs');
  assert.ok(existsSync(file), 'scripts/spent-ratchet.mjs is absent');
  const m = await import(pathToFileURL(file).href);
  assert.deepEqual(Object.keys(m), ['judgeSpent'], 'the script exports more or less than judgeSpent');
  const { judgeSpent } = m;
  const retired = judgeSpent({ baseline: null });
  assert.equal(retired.verdict, 'PASS'); assert.equal(retired.state, 'retired');
  const running = judgeSpent({ baseline: ['a', 'b'] });
  assert.equal(running.verdict, 'PASS'); assert.equal(running.state, 'running'); assert.equal(running.remaining, 2);
  const spent = judgeSpent({ baseline: [] });
  assert.equal(spent.verdict, 'FAIL'); assert.equal(spent.reason, 'spent-not-retired'); assert.equal(spent.then, 'preventive');
  for (const bad of [undefined, {}, { baseline: undefined }, { baseline: 'a' }, { baseline: {} }, { baseline: ['a', 'a'] }, { baseline: [1] }, { baseline: [''] }, { baseline: [null] }]) {
    const r = judgeSpent(bad);
    assert.equal(r.verdict, 'UNKNOWN', `${JSON.stringify(bad)} is not UNKNOWN`);
    assert.equal(r.reason, 'could-not-judge');
  }
  const frozen = Object.freeze({ baseline: Object.freeze(['a']) });
  assert.equal(judgeSpent(frozen).verdict, 'PASS', 'a frozen input is refused');
  assert.deepEqual(judgeSpent({ baseline: ['b', 'a'] }), judgeSpent({ baseline: ['a', 'b'] }), 'the order of the names changes the answer');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\b|\brequire\(/m, 'the script imports something');
  assert.doesNotMatch(src, /\b(readFile|writeFile|Date|process|fetch|setTimeout|Math\.random)\b/, 'the script reads a file, the clock, the environment or the network');
  assert.doesNotMatch(src, /\b(planned|known|regression|PLAN)\b|\b[CITF]\d{2,}\b|\bCTL\d+\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai/, 'the script names a kind, a record, a control or a path');
  // the ratchet stays as it was: a spent ratchet still passes the change judged
  const { judgeRun } = await import(pathToFileURL(join(scripts, 'ratchet.mjs')).href);
  const r = judgeRun({ findings: [], baseline: [], previous: [] });
  assert.equal(r.verdict, 'PASS', 'a spent ratchet no longer passes');
  assert.equal(r.spent, true); assert.equal(r.then, 'preventive');
}

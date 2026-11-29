// Case controls/T1896 tests: controls/F249
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const TDD = join(pkg, 'skills/kaal-controls/scripts/tdd.mjs');
export const id = 'controls/T1896';
export const tests = ['controls/F249'];
export const title = 'judgeAllowedRed holds a RED Case that one open record allows, names an unallowed, stale, absent, closed, overlapping and mis-referenced Case (UNKNOWN still wins over each), says UNKNOWN for what it cannot read and for a run not stated complete, and shows a plain RED and a judged PASS';
const rec = (kind, holder, ids, open = true) => ({ kind, holder, open, entries: ids.map((id) => ({ id, reference: holder })) });
const o = (id, state) => ({ id, state });
export async function run() {
  assert.ok(existsSync(TDD), 'skills/kaal-controls/scripts/tdd.mjs is absent');
  const { judgeAllowedRed } = await import(pathToFileURL(TDD).href);
  const kinds = ['planned', 'accepted', 'known', 'regression'];
  for (const k of kinds) {
    const r = judgeAllowedRed({ complete: true, observed: [o('a', 'RED'), o('b', 'GREEN')], allowed: [rec(k, 'h/1', ['a'])] });
    assert.equal(r.verdict, 'PASS', `${k}: an allowed RED Case did not pass`);
    assert.equal(r.plain, 'RED', `${k}: a plain run does not show the allowed Case RED`);
    assert.deepEqual(r.held, [{ id: 'a', source: k, holder: 'h/1' }], `${k}: the held Case is not named with its source and holder`);
    assert.deepEqual(r.findings, []);
  }
  const f = (observed, allowed) => judgeAllowedRed({ complete: true, observed, allowed });
  const kind = (r) => r.findings.map((x) => `${x.kind}:${x.id}`);
  assert.deepEqual(kind(f([o('a', 'RED')], [])), ['unallowed:a']); assert.equal(f([o('a', 'RED')], []).verdict, 'FAIL');
  assert.deepEqual(kind(f([o('a', 'GREEN')], [rec('known', 'd/1', ['a'])])), ['stale:a'], 'an allowed Case that passes is not stale');
  assert.deepEqual(kind(f([], [rec('known', 'd/1', ['a'])])), ['absent:a'], 'an allowed Case that was not run is not absent');
  assert.deepEqual(kind(f([o('a', 'RED')], [rec('planned', 'c/1', ['a'], false)])), ['closed:a'], 'an entry of a closed record is not found');
  assert.deepEqual(kind(f([o('a', 'RED')], [rec('planned', 'c/1', ['a']), rec('known', 'd/1', ['a'])])), ['overlap:a'], 'a Case with two owners is not found');
  const wrong = { kind: 'planned', holder: 'c/1', open: true, entries: [{ id: 'a', reference: 'c/9' }] };
  assert.deepEqual(kind(f([o('a', 'RED')], [wrong])), ['reference:a'], 'an entry that names another record is not found');
  for (const r of [f([o('a', 'UNKNOWN')], [rec('planned', 'c/1', ['a'])]), f([o('a', 'UNKNOWN')], []), f([{ id: 'a', state: 'maybe' }], []), f([o('a', 'RED')], [{ kind: 'wish', holder: 'x', open: true, entries: [] }]), f([o('a', 'RED'), o('a', 'RED')], []), f(undefined, []), f([], undefined)]) {
    assert.equal(r.verdict, 'UNKNOWN', 'something unreadable or that did not run was not UNKNOWN');
  }
  assert.equal(f([o('a', 'UNKNOWN'), o('b', 'RED')], []).verdict, 'UNKNOWN', 'UNKNOWN does not win over FAIL');
  // UNKNOWN dominates FAIL whatever else holds about the same Case: closed, overlapping or mis-referenced allowances do not hide it.
  const closed = rec('planned', 'c/1', ['a'], false);
  assert.equal(f([o('a', 'UNKNOWN')], [closed]).verdict, 'UNKNOWN', 'an UNKNOWN Case with a closed allowance was not UNKNOWN');
  assert.equal(f([o('a', 'UNKNOWN'), o('b', 'RED')], [closed]).verdict, 'UNKNOWN', 'a closed allowance let FAIL win over UNKNOWN');
  assert.equal(f([o('a', 'UNKNOWN')], [rec('planned', 'c/1', ['a']), rec('known', 'd/1', ['a'])]).verdict, 'UNKNOWN', 'an UNKNOWN Case with overlapping allowances was not UNKNOWN');
  assert.equal(f([o('a', 'UNKNOWN')], [wrong]).verdict, 'UNKNOWN', 'an UNKNOWN Case with a mis-referenced entry was not UNKNOWN');
  assert.equal(f([o('a', 'GREEN')], []).plain, 'GREEN'); assert.equal(f([o('a', 'GREEN')], []).verdict, 'PASS');
  // Execution completeness is an explicit fact: a run that is not stated complete never passes, whatever it shows.
  for (const complete of [undefined, false, 'yes', 1, null]) {
    const r = judgeAllowedRed({ complete, observed: [o('a', 'GREEN')], allowed: [] });
    assert.equal(r.verdict, 'UNKNOWN', `complete=${String(complete)} passed or failed instead of UNKNOWN`);
    assert.equal(r.reason, 'run-incomplete');
  }
  assert.equal(judgeAllowedRed({ complete: false, observed: [o('a', 'RED')], allowed: [rec('planned', 'c/1', ['a'])] }).verdict, 'UNKNOWN', 'an incomplete run with a held RED Case passed');
  const rev = (xs) => [...xs].reverse();
  const A = [o('a', 'RED'), o('b', 'RED'), o('c', 'GREEN')], R = [rec('planned', 'c/1', ['a']), rec('known', 'd/1', ['b', 'c'])];
  assert.deepEqual(f(A, R), f(rev(A), rev(R)), 'the answer depends on the order of the inputs');
}

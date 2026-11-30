// Case change/T7044 tests: change/G26
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRedAdded } from '../../lib/red-added.mjs';
export const id = 'change/T7044';
export const tests = ['change/G26'];
export const closes = ['change/G26'];
export const title = 'red added: a changed reference counts as growth, findings are sorted, and the judge is pure';
const KINDS = { planned: 'kaal-change/planned-red@1', regression: 'kaal-change/regression-red@1' };
const list = (kind, ids = []) => ({ schema: KINDS[kind], entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C274' })) });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const before = list('planned', [1]);
  const moved = { schema: KINDS.planned, entries: [{ ...before.entries[0], reference: 'change/C999' }] };
  assert.deepEqual(kinds(judgeRedAdded({ kind: 'planned', phase: 'DO', before, after: moved })), ['added-outside-plan']);
  assert.equal(judgeRedAdded({ kind: 'planned', phase: 'PLAN', before, after: moved }).verdict, 'PASS');
  const input = { kind: 'regression', phase: 'DO', before: list('regression', [1]), after: list('regression', [3, 1, 2]) };
  const copy = JSON.stringify(input);
  const r = judgeRedAdded(input);
  assert.equal(JSON.stringify(input), copy, 'input changed');
  assert.deepEqual(judgeRedAdded(JSON.parse(copy)), r);
  const keys = r.findings.map((f) => `${f.kind}:${f.entry}`);
  assert.deepEqual(keys, [...keys].sort(), 'findings are not sorted');
  assert.equal(keys.length, 2);
  assert.ok(!/\bgit\b|process\.|fetch\(|readFile/.test(String(judgeRedAdded)), 'not pure');
}
test(id, () => run());

// Case change/T7055 tests: change/G29
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRedAdded } from '../../lib/red-added.mjs';
export const id = 'change/T7055';
export const tests = ['change/G29'];
export const closes = ['change/G29'];
export const title = 'red added: a list of kaal-controls/red-list@1 is judged, and the retired kaal-change/planned-red@1 is UNKNOWN';
const list = (schema, ids = []) => ({ schema, entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C318' })) });
export function run() {
  const NEW = 'kaal-controls/red-list@1';
  const OLD = 'kaal-change/planned-red@1';
  assert.equal(judgeRedAdded({ kind: 'planned', phase: 'PLAN', before: list(NEW, [1]), after: list(NEW, [1, 2]) }).verdict, 'PASS');
  const r = judgeRedAdded({ kind: 'planned', phase: 'DO', before: list(NEW, [1]), after: list(NEW, [1, 2]) });
  assert.equal(r.verdict, 'FAIL');
  assert.deepEqual(r.findings.map((f) => f.kind), ['added-outside-plan']);
  for (const [before, after] of [[list(OLD, [1]), list(OLD, [1])], [list(NEW, [1]), list(OLD, [1, 2])]]) {
    const u = judgeRedAdded({ kind: 'planned', phase: 'PLAN', before, after });
    assert.equal(u.verdict, 'UNKNOWN');
    assert.ok(u.message.includes(NEW));
  }
}
test(id, () => run());

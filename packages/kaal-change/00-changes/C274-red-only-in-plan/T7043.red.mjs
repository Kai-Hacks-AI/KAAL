// Case change/T7043 tests: change/G26
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRedAdded } from '../../lib/red-added.mjs';
export const id = 'change/T7043';
export const tests = ['change/G26'];
export const closes = ['change/G26'];
export const title = 'red added: a kind that is not owned by Change, a phase not known, or a list not valid is UNKNOWN naming the cause';
const KINDS = { planned: 'kaal-change/planned-red@1' };
const list = (kind, ids = []) => ({ schema: KINDS[kind], entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C274' })) });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const ok = { kind: 'planned', phase: 'DO', before: list('planned', [1]), after: list('planned', [1]) };
  const bad = [
    { kind: 'accepted' }, { kind: 'known' }, { kind: 'regression' }, { kind: undefined }, { kind: '' },
    { phase: undefined }, { phase: 'LAUNCH' }, { phase: 7 },
    { after: { schema: 'kaal-change/regression-red@1', entries: [] } }, { before: { schema: 'x', entries: [] } },
    { after: { schema: KINDS.planned, entries: 'x' } },
    { after: { schema: KINDS.planned, entries: [{ id: 'a' }] } },
    { after: { schema: KINDS.planned, entries: [{ id: 'a', reference: 'r' }, { id: 'a', reference: 'r' }] } },
    { before: 'x' }, { after: undefined },
  ];
  for (const o of bad) {
    const r = judgeRedAdded({ ...ok, ...o });
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify(o));
    assert.ok(r.message.length > 0, 'no cause');
  }
  assert.equal(judgeRedAdded().verdict, 'UNKNOWN');
}
test(id, () => run());

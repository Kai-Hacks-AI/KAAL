// Case change/T2195 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure } from '../../lib/closure.mjs';
export const id = 'change/T2195';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'ACT completed needs every required obligation with evidence that resolves in the folder; booleans, empty or unresolved evidence are UNKNOWN, contradicting evidence is FAIL';
const OB = ['enduring-verified', 'records-kept', 'register-empty'];
const names = ['C1.md', 'act.md', 'T1.test.mjs', 'planned-red.json', 'evidence.md'];
const ev = (o, refs = ['evidence.md']) => ({ obligation: o, evidence: refs });
const folder = (obligations, extra = {}) => ({ folder: { names, records: { 'act.md': { obligations }, 'evidence.md': { results: { T1: 'pass' } }, 'planned-red.json': { entries: [] }, ...extra } } });
export function run() {
  const ok = judgeClosure(folder(OB.map((o) => ev(o))));
  assert.equal(ok.verdict, 'PASS');
  assert.equal(ok.actCompleted, true);
  const unknown = [
    folder(OB.map((o) => ({ obligation: o, done: true }))),
    folder(OB.map((o) => ev(o, []))),
    folder(OB.map((o) => ev(o, ['missing.md']))),
    folder(OB.slice(1).map((o) => ev(o))),
    folder([...OB.map((o) => ev(o)), ev('invented')]),
    { folder: { names, records: { 'act.md': {} } } },
    {}, { folder: null }, { base: { hasAct: false }, head: { hasAct: true } },
  ];
  for (const input of unknown) {
    const r = judgeClosure(input);
    assert.equal(r.verdict, 'UNKNOWN');
    assert.notEqual(r.actCompleted, true);
    assert.ok(r.message.length > 0, 'names the missing evidence');
  }
  const bad = judgeClosure(folder(OB.map((o) => ev(o)), { 'planned-red.json': { entries: [{ id: 'x', reference: 'r' }] } }));
  assert.equal(bad.verdict, 'FAIL');
  assert.ok(bad.findings.some((f) => f.kind === 'obligation-not-met'));
  assert.notEqual(bad.actCompleted, true);
}
test(id, () => run());

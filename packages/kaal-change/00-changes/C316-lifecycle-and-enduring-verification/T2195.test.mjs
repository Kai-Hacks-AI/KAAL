// Case change/T2195 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure } from '../../lib/closure.mjs';
export const id = 'change/T2195';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'each ACT obligation is established by its own kind of evidence; a resolving reference of the wrong kind, an incomplete one or a reused one is UNKNOWN, contradicting evidence is FAIL';
const names = ['C1.md', 'act.md', 'T1.test.mjs', 'T2.test.mjs', 'planned-red.json', 'evidence.md', 'baseline.md'];
const declared = ['act.md', 'evidence.md', 'baseline.md'];
const scope = ['change/I1', 'change/I2'];
const results = [{ case: 'T1', claims: ['change/I1'], result: 'pass' }, { case: 'T2', claims: ['change/I2'], result: 'pass' }];
const good = () => ({
  'enduring-verified': { evidence: [{ case: 'T1' }, { case: 'T2' }] },
  'records-kept': { evidence: [{ record: 'act.md' }, { record: 'evidence.md' }, { record: 'baseline.md' }] },
  'register-empty': { evidence: [{ record: 'planned-red.json' }] },
});
const mk = (obl, over = {}) => ({ folder: { names, scope, declaredRecords: declared, results, records: { 'act.md': { obligations: obl }, 'planned-red.json': { entries: [] }, ...over } } });
export function run() {
  const ok = judgeClosure(mk(good()));
  assert.equal(ok.verdict, 'PASS');
  assert.equal(ok.actCompleted, true);
  const variant = (f) => { const o = good(); f(o); return o; };
  const unknown = [
    mk(variant((o) => { o['enduring-verified'].evidence = [{ case: 'T1' }]; })),
    mk(variant((o) => { o['enduring-verified'].evidence = [{ record: 'evidence.md' }]; })),
    mk(variant((o) => { o['records-kept'].evidence = [{ record: 'act.md' }]; })),
    mk(variant((o) => { o['register-empty'].evidence = [{ case: 'T1' }]; })),
    mk(variant((o) => { o['register-empty'].evidence = [{ record: 'evidence.md' }]; })),
    mk(variant((o) => { o['records-kept'].evidence = [{ case: 'T1' }, { record: 'act.md' }, { record: 'evidence.md' }, { record: 'baseline.md' }]; })),
    mk(variant((o) => { delete o['register-empty']; })),
    mk(variant((o) => { o.invented = { evidence: [{ record: 'act.md' }] }; })),
    mk(variant((o) => { o['records-kept'] = { done: true }; })),
    mk(variant((o) => { o['enduring-verified'].evidence = []; })),
    mk(variant((o) => { o['enduring-verified'].evidence = [{ case: 'T9' }]; })),
    {}, { folder: null }, { base: { hasAct: false }, head: { hasAct: true } },
  ];
  for (const input of unknown) {
    const r = judgeClosure(input);
    assert.equal(r.verdict, 'UNKNOWN');
    assert.notEqual(r.actCompleted, true);
    assert.ok(r.message.length > 0, 'names the missing or non-establishing evidence');
  }
  const reuse = mk(variant((o) => { o['records-kept'].evidence.push({ case: 'T1' }); }));
  assert.ok(judgeClosure(reuse).findings.some((f) => f.kind === 'evidence-reused'));
  const failing = judgeClosure(mk(good(), { 'planned-red.json': { entries: [{ id: 'x', reference: 'r' }] } }));
  assert.equal(failing.verdict, 'FAIL');
  assert.ok(failing.findings.some((f) => f.kind === 'obligation-not-met'));
}
test(id, () => run());

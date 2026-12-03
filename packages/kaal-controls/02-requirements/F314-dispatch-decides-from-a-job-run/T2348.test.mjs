// Case controls/T2348 tests: controls/F314
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2348';
export const tests = ['controls/F314'];
export const title = 'allPassRun is PASS only when every required Control has a PASS bound to an equivalent Run, FAIL naming the Controls when one fails, UNKNOWN otherwise and when nothing is required; and the safeguards keep their homes end to end: a refusal from Accept, an already dispatched handover from the ledger Control, an unreadable record as UNKNOWN, none of them dispatching';
export async function run() {
  const dir = join(pkg, 'skills/kaal-controls/scripts/lib');
  assert.ok(existsSync(join(dir, 'dispatch-run.mjs')), 'dispatch-run.mjs is absent');
  const { decideDispatchRun, allPassRun } = await import(pathToFileURL(join(dir, 'dispatch-run.mjs')).href);
  const { judgeRunLedger } = await import(pathToFileURL(join(dir, 'ledger.mjs')).href);
  const run = (o = {}) => ({ id: 'run-1', definition: { id: 'dispatch-def', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'p@a', ...o });
  const j = (control, verdict, r = run()) => ({ control, run: r, verdict });
  const all = (judgements, required = ['ready', 'accept', 'once']) => allPassRun({ run: run(), required, judgements });
  assert.equal(all([j('ready', 'PASS'), j('accept', 'PASS'), j('once', 'PASS')]).verdict, 'PASS');
  const f = all([j('ready', 'PASS'), j('accept', 'FAIL'), j('once', 'FAIL')]); assert.equal(f.verdict, 'FAIL'); assert.deepEqual(f.controls, ['accept', 'once']);
  const order = all([j('ready', 'PASS'), j('accept', 'FAIL'), j('once', 'FAIL')], ['once', 'ready', 'accept']); assert.deepEqual(order.controls, ['accept', 'once'], 'the Controls are named in sorted order');
  assert.equal(all([j('ready', 'PASS'), j('accept', 'FAIL')]).verdict, 'FAIL', 'a known FAIL is not hidden by a Control without a verdict');
  assert.equal(all([j('ready', 'PASS'), j('accept', 'PASS')]).verdict, 'UNKNOWN', 'a Control without a verdict is not a PASS');
  assert.equal(all([j('ready', 'PASS'), j('accept', 'PASS'), j('once', 'PASS', run({ work: { id: 'w1', revision: 'r3' } }))]).verdict, 'UNKNOWN', 'a verdict for another revision is not for this Run');
  assert.equal(all([j('ready', 'PASS'), j('accept', 'PASS'), j('once', 'PASS'), j('once', 'FAIL')]).verdict, 'UNKNOWN', 'contradicting verdicts are not a PASS');
  assert.equal(all([], []).verdict, 'UNKNOWN', 'nothing required is UNKNOWN'); assert.equal(allPassRun().verdict, 'UNKNOWN');
  assert.equal(all([j('ready', 'PASS', run({ id: 'run-9' })), j('accept', 'PASS', run({ id: 'run-8' })), j('once', 'PASS', run({ id: 'run-7' }))]).verdict, 'PASS', 'a verdict is bound to the Run by equivalence, not identity');
  const done = (r) => ({ run: r, outcome: 'complete', evidence: 'receipt', actedOn: r.work.revision });
  const compose = (reports, accept) => { const once = judgeRunLedger({ run: run(), reports }); const auth = allPassRun({ run: run(), required: ['accept', 'once'], judgements: [j('accept', accept), j('once', once.verdict)] }); return { auth, decision: decideDispatchRun({ run: run(), authorization: { run: auth.run, verdict: auth.verdict } }) }; };
  const ok = compose([], 'PASS'); assert.equal(ok.decision.act, 'dispatch');
  const dup = compose([done(run({ id: 'earlier' }))], 'PASS'); assert.equal(dup.decision.act, 'no-act'); assert.deepEqual(dup.auth.controls, ['once'], 'the ledger Control is the home of already dispatched');
  const refused = compose([], 'FAIL'); assert.equal(refused.decision.cause, 'refused'); assert.deepEqual(refused.auth.controls, ['accept']);
  const unreadable = compose([{ not: 'a report' }], 'PASS'); assert.equal(unreadable.decision.act, 'no-act'); assert.equal(unreadable.decision.cause, 'unknown', 'an unreadable record is UNKNOWN, never empty');
  assert.equal(compose([{ run: run({ id: 'x' }), outcome: 'incomplete' }], 'PASS').decision.act, 'dispatch', 'an incomplete Run may retry');
}

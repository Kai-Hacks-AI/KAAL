// Case controls/T2298 tests: controls/F305
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2298';
export const tests = ['controls/F305'];
export const title = 'one judgement serves every Actor strategy: the Job Definition alone tells an Approver, an Inspector and a Dispatcher Run apart, a Report of one is not a Report of another, and fields and policy a consumer adds are never read';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/ledger.mjs');
  assert.ok(existsSync(file), 'ledger.mjs is absent');
  const { judgeRunLedger } = await import(pathToFileURL(file).href);
  const mk = (def, o = {}) => ({ id: `run-${def}`, definition: { id: def, revision: 'v1' }, work: { id: 'sync#1', revision: 'abc' }, parameters: 'g1', ...o });
  const done = (r) => ({ run: r, outcome: 'complete', evidence: `receipt-${r.definition.id}`, actedOn: r.work.revision });
  const ledger = [done(mk('approve')), done(mk('dispatch'))];
  assert.equal(judgeRunLedger({ run: mk('approve', { id: 'again' }), reports: ledger }).verdict, 'FAIL');
  assert.equal(judgeRunLedger({ run: mk('dispatch', { id: 'again' }), reports: ledger }).verdict, 'FAIL');
  assert.equal(judgeRunLedger({ run: mk('inspect'), reports: ledger }).verdict, 'PASS', 'a Report of another Definition is no Report of this one');
  assert.equal(judgeRunLedger({ run: mk('approve', { parameters: 'g2' }), reports: ledger }).verdict, 'PASS', 'a new generation is another Run');
  for (const name of ['approve', 'inspect', 'dispatch', 'publish', 'some-other-actor']) {
    const r = judgeRunLedger({ run: mk(name, { id: 'again' }), reports: [done(mk(name))] });
    assert.equal(r.verdict, 'FAIL', `the judgement depends on the Definition named ${name}`);
    assert.equal(judgeRunLedger({ run: mk(name), reports: [] }).verdict, 'PASS');
  }
  const noisy = judgeRunLedger({ run: mk('inspect'), reports: ledger, policy: { permitted: [] }, target: 'x', strategy: 'inspect' });
  assert.equal(noisy.verdict, 'PASS', 'a field the module does not know is ignored');
}

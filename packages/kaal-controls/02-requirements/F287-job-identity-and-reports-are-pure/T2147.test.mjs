// Case controls/T2147 tests: controls/F287
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2147';
export const tests = ['controls/F287'];
export const title = 'a Job Report is valid only with its Run, an outcome and, when complete, evidence and the revision actually acted on; a ledger with any invalid entry is unreliable, an empty one is reliable, and an unreliable ledger is never read as empty';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/job.mjs');
  assert.ok(existsSync(file), 'job.mjs is absent');
  const m = await import(pathToFileURL(file).href);
  const { validReport, reportsReliable } = m;
  const job = (o = {}) => ({ id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'p', ...o });
  const R = job();
  const c = (extra = {}) => ({ run: R, outcome: 'complete', actedOn: 'r2', evidence: 'receipt-1', ...extra });
  const i = (extra = {}) => ({ run: R, outcome: 'incomplete', ...extra });
  assert.equal(validReport(c()), true); assert.equal(validReport(i()), true); assert.equal(validReport(i({ actedOn: 'r2' })), true);
  assert.equal(validReport(c({ verdicts: [], actions: [] })), true, 'no schema is fixed beyond identity');
  for (const bad of [null, undefined, 'x', {}, { run: R }, c({ outcome: 'maybe' }), c({ outcome: undefined }), c({ actedOn: undefined }), c({ actedOn: 'r3' }), c({ evidence: undefined }), c({ evidence: '' }), i({ actedOn: 'r3' }), c({ run: job({ id: '' }) }), c({ run: undefined })]) assert.equal(validReport(bad), false, JSON.stringify(bad));
  assert.equal(reportsReliable([]), true, 'an empty ledger is known: nothing reported'); assert.equal(reportsReliable([c(), i({ run: job({ id: 'run-9' }) })]), true);
  for (const bad of [undefined, null, 'none', {}, 3, [null], [c(), {}], [{}, c()], [c({ actedOn: 'r3' })]]) assert.equal(reportsReliable(bad), false, JSON.stringify(bad));
  const ledger = [c(), i()]; const before = JSON.stringify(ledger); reportsReliable(ledger); validReport(ledger[0]); assert.equal(JSON.stringify(ledger), before, 'an input was changed');
}

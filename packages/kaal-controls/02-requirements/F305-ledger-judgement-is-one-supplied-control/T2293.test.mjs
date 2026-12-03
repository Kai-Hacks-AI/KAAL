// Case controls/T2293 tests: controls/F305
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2293';
export const tests = ['controls/F305'];
export const title = 'judgeRunLedger is PASS when no complete Report of an equivalent Run exists (an empty reliable ledger included), FAIL with the Report when one does, does not count incomplete Reports (PASS then means only that no complete equivalent Report is supplied, never that a retry is permitted) and Reports that differ in Definition identity or revision, Work identity or revision, or parameters, and is UNKNOWN for an invalid Run or an unreliable ledger, never read as empty or without its bad entry';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/ledger.mjs');
  assert.ok(existsSync(file), 'ledger.mjs is absent');
  const { judgeRunLedger } = await import(pathToFileURL(file).href);
  const run = (o = {}) => ({ id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'p', ...o });
  const done = (r, o = {}) => ({ run: r, outcome: 'complete', evidence: 'receipt-1', actedOn: r.work.revision, ...o });
  const v = (reports, r = run()) => judgeRunLedger({ run: r, reports });
  assert.equal(v([]).verdict, 'PASS', 'not yet reported is known: PASS');
  const hit = done(run({ id: 'run-0' }));
  const fail = v([hit]); assert.equal(fail.verdict, 'FAIL'); assert.deepEqual(fail.report, hit, 'FAIL names the Report that shows it');
  assert.equal(v([done(run({ id: 'run-0' })), done(run({ id: 'run-7' }))]).verdict, 'FAIL');
  assert.equal(v([{ run: run({ id: 'run-0' }), outcome: 'incomplete' }]).verdict, 'PASS', 'an incomplete Report does not count: PASS says only that no complete Report of an equivalent Run is in the supplied Reports, not that retry is permitted');
  assert.equal(v([{ run: run({ id: 'run-0' }), outcome: 'incomplete', actedOn: 'r2' }]).verdict, 'PASS');
  for (const other of [run({ definition: { id: 'd2', revision: 'v1' } }), run({ definition: { id: 'd1', revision: 'v2' } }), run({ work: { id: 'w9', revision: 'r2' } }), run({ work: { id: 'w1', revision: 'r3' } }), run({ parameters: 'q' })]) assert.equal(v([done(other)]).verdict, 'PASS', `not equivalent: ${JSON.stringify(other)}`);
  for (const bad of [null, undefined, {}, run({ id: '' }), run({ parameters: 7 })]) assert.equal(judgeRunLedger({ run: bad, reports: [] }).verdict, 'UNKNOWN', 'an invalid Run');
  for (const bad of [undefined, null, 'x', {}, [{}], [null], [hit, { run: run(), outcome: 'complete' }], [hit, { run: run(), outcome: 'complete', evidence: '', actedOn: 'r2' }], [{ run: run(), outcome: 'complete', evidence: 'e', actedOn: 'r9' }]]) assert.equal(v(bad).verdict, 'UNKNOWN', `an unreliable ledger: ${JSON.stringify(bad)}`);
  assert.equal(v([hit, {}]).verdict, 'UNKNOWN', 'a bad entry is never skipped, even beside a Report that shows FAIL');
  assert.equal(judgeRunLedger().verdict, 'UNKNOWN'); assert.equal(judgeRunLedger({}).verdict, 'UNKNOWN');
  const a = run(), l = [hit]; const before = JSON.stringify([a, l]); v(l, a); assert.equal(JSON.stringify([a, l]), before, 'an input was changed');
  assert.deepEqual(v([hit]), v([hit]), 'the same inputs give the same answer');
}

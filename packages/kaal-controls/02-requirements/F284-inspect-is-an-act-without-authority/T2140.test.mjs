// Case controls/T2140 tests: controls/F284
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2140';
export const tests = ['controls/F284'];
export const title = 'the Actor judges no ledger: the decision never reads a record of Job Reports (a complete equivalent report changes nothing) and the library has no inspectionStatus; whether an equivalent Run has completed is the judgement of a reusable detective Control composed into the authorization';
const run0 = (o = {}) => ({ id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'scope=all', ...o });
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/inspect.mjs');
  assert.ok(existsSync(file), 'inspect.mjs is absent');
  const lib = await import(pathToFileURL(file).href);
  assert.deepEqual(Object.keys(lib).sort(), ['decideInspect'], 'the Inspect library exports more than the decision (a ledger judgement such as inspectionStatus)');
  const R = run0();
  const done = [{ run: R, outcome: 'complete', actedOn: 'r2', evidence: 'e' }];
  const a = { run: R, verdict: 'PASS' };
  assert.deepEqual(lib.decideInspect({ run: R, authorization: a, reports: done }), lib.decideInspect({ run: R, authorization: a }), 'a recorded report changed the decision');
  assert.deepEqual(lib.decideInspect({ run: R, authorization: a, reports: 'unreadable' }), lib.decideInspect({ run: R, authorization: a }), 'an unreadable record changed the decision');
  assert.equal(lib.decideInspect({ run: R, authorization: { run: R, verdict: 'FAIL' }, reports: done }).cause, 'refused', 'the composed verdict is what refuses');
}

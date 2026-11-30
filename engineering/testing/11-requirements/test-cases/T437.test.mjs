// Case testing/T437 tests: testing/F185
import assert from 'node:assert/strict';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);

const cases = [
  { id: 'x/T1', file: 'T1.test.mjs', tests: ['x/F1'], parked: false, platforms: null },
  { id: 'x/T2', file: 'T2.test.mjs', tests: ['x/F1'], parked: false, platforms: ['win32'] },
  { id: 'x/T3', file: 'T3.test.mjs', tests: ['x/F1'], parked: false, platforms: ['linux', 'darwin'] },
];
const test = (file, name) => ({ id: `${file} > ${name}`, file, path: [], name, role: 'leaf', actual: 'GREEN', case: null });
const report = (platform, files) => ({
  schema: 'kaal-testing/run-report@1', counts: { GREEN: files.length, RED: 0, UNKNOWN: 0 }, diagnostics: [],
  tests: files.map((f) => test(f, f)),
  execution: { complete: true, timeoutMs: 1000, node: '24.0.0', ...(platform ? { platform } : {}), files, problems: [] },
});
const observe = (rep) => {
  const files = rep.execution.files;
  return { report: rep, requested: files, cases, findings: [], revision: 'r', expectedRevision: 'r', runId: 'run', producedBy: 't' };
};

export const id = 'testing/T437';
export const tests = ['testing/F185'];
export const title = 'testing/F185 an observation taken on a platform leaves out the Cases that do not apply to it and lists them, observes the others as before, and changes nothing when the report states no platform';

export async function run() {
  const { assembleObservation } = await load('lib/observation.mjs');

  const linux = assembleObservation(observe(report('linux', ['T1.test.mjs', 'T3.test.mjs'])));
  assert.deepEqual(linux.observed, { 'x/T1': 'GREEN', 'x/T3': 'GREEN' }, 'a Case that does not apply is observed, or one that applies is not');
  assert.deepEqual(linux.evidence.notApplicable, [{ id: 'x/T2', platforms: ['win32'] }], 'the Case that does not apply is not listed with its platforms');
  assert.ok(!('x/T2' in linux.evidence.reasons), 'a Case that does not apply is given a reason to be UNKNOWN');

  const win = assembleObservation(observe(report('win32', ['T1.test.mjs', 'T2.test.mjs'])));
  assert.deepEqual(win.observed, { 'x/T1': 'GREEN', 'x/T2': 'GREEN' }, 'on win32 the Cases of win32 and the undeclared are observed and T3 is left out');
  assert.deepEqual(win.evidence.notApplicable, [{ id: 'x/T3', platforms: ['linux', 'darwin'] }]);

  const none = assembleObservation(observe(report(undefined, ['T1.test.mjs'])));
  assert.deepEqual(none.observed, { 'x/T1': 'GREEN', 'x/T2': 'UNKNOWN', 'x/T3': 'UNKNOWN' }, 'a report with no platform changed what is observed');
  assert.deepEqual(none.evidence.notApplicable, [], 'a report with no platform made a Case not applicable');
}

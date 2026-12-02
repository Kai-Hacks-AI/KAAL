// Case testing/T2214 tests: testing/F181
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);

const cases = [
  { id: 'x/T1', file: 'T1.test.mjs', tests: ['x/F1'], parked: false },
  { id: 'x/T2', file: 'T2.test.mjs', tests: ['x/F1'], parked: false },
];
const test = (file, name, actual = 'GREEN') => ({ id: `${file} > ${name}`, file, path: [], name, role: 'leaf', actual, case: null });
// T1 ran and is GREEN; T2 was stopped (an execution problem of that file only).
const report = ({ complete = true, files = ['T1.test.mjs', 'T2.test.mjs'], tests: t, problems } = {}) => ({
  schema: 'kaal-testing/run-report@1', counts: { GREEN: 0, RED: 0, UNKNOWN: 0 }, diagnostics: [],
  tests: t ?? [test('T1.test.mjs', 'x/T1'), ...(complete ? [test('T2.test.mjs', 'x/T2')] : [])],
  execution: { complete, timeoutMs: 1000, node: '24.0.0', files, problems: problems ?? (complete ? [] : [{ file: 'T2.test.mjs', kind: 'timeout', detail: 'stopped' }]) },
});
const base = { requested: ['T1.test.mjs', 'T2.test.mjs'], cases, findings: [], producedBy: 'a run', runId: 'run-1' };

export const id = 'testing/T2214';
export const tests = ['testing/F181'];
export const title = 'testing/F181 execution completeness and evidence integrity are two facts, each stated by itself: neither is derived from the other, an unreadable report says null for completeness, and a Case is never GREEN unless both hold for its file';

export async function run() {
  assert.ok(existsSync(join(pkg, 'lib/interfaces.mjs')), 'lib/interfaces.mjs is absent');
  const { interfaces } = await load('lib/interfaces.mjs');
  const { assembleObservation } = await load('lib/observation.mjs');
  const entry = interfaces().interfaces.find((e) => e.id === 'observation');
  assert.deepEqual(entry.facts, ['evidence.revision', 'evidence.expectedRevision', 'evidence.runId', 'evidence.producedBy', 'evidence.execution.complete', 'evidence.intact'], 'the observation entry does not list completeness and integrity as separate facts');

  // complete and intact
  const ok = assembleObservation({ ...base, report: report(), revision: 'r1', expectedRevision: 'r1' });
  assert.equal(ok.evidence.execution.complete, true);
  assert.equal(ok.evidence.intact, true);
  assert.deepEqual(ok.evidence.integrity, []);
  assert.deepEqual(ok.observed, { 'x/T1': 'GREEN', 'x/T2': 'GREEN' });

  // complete, not intact: the record names other content than the examined. Completeness is still true; every Case is UNKNOWN.
  const other = assembleObservation({ ...base, report: report(), revision: 'r1', expectedRevision: 'r2' });
  assert.equal(other.evidence.execution.complete, true, 'an identity mismatch changed the completeness of the execution');
  assert.equal(other.evidence.intact, false, 'an identity mismatch is not an integrity finding');
  assert.ok(other.evidence.integrity.length > 0);
  assert.ok(Object.values(other.observed).every((s) => s === 'UNKNOWN'), 'a Case is not UNKNOWN on evidence that is not intact');

  // complete, not intact: the report names a file nobody asked for
  const extra = assembleObservation({ ...base, report: report({ files: ['T1.test.mjs', 'T2.test.mjs', 'T9.test.mjs'] }), revision: 'r1', expectedRevision: 'r1' });
  assert.equal(extra.evidence.execution.complete, true, 'an unrequested file changed the completeness');
  assert.equal(extra.evidence.intact, false);

  // incomplete, intact: one file stopped. The Case of the file that ran keeps its state; the stopped one is UNKNOWN.
  const stopped = assembleObservation({ ...base, report: report({ complete: false }), revision: 'r1', expectedRevision: 'r1' });
  assert.equal(stopped.evidence.execution.complete, false);
  assert.equal(stopped.evidence.intact, true, 'a stopped file made the evidence not intact');
  assert.equal(stopped.observed['x/T1'], 'GREEN');
  assert.equal(stopped.observed['x/T2'], 'UNKNOWN');

  // a requested file the report does not name: the run did not do what was asked, and the report is not what was asked for
  const missing = assembleObservation({ ...base, report: report({ files: ['T1.test.mjs'] }), revision: 'r1', expectedRevision: 'r1' });
  assert.equal(missing.evidence.execution.complete, false, 'a requested file that did not run left the execution complete');

  // an unreadable report: completeness cannot be said, and the evidence is not intact
  const unreadable = assembleObservation({ ...base, report: { schema: 'something-else' }, revision: 'r1', expectedRevision: 'r1' });
  assert.equal(unreadable.evidence.execution.complete, null, 'completeness of an unreadable report is not null');
  assert.equal(unreadable.evidence.intact, false);
  assert.ok(Object.values(unreadable.observed).every((s) => s === 'UNKNOWN'));

  // independence: all three of these combinations occur, so neither fact says the other
  const seen = new Set([ok, other, stopped, unreadable].map((r) => `${r.evidence.execution.complete}/${r.evidence.intact}`));
  assert.deepEqual([...seen].sort(), ['false/true', 'null/false', 'true/false', 'true/true'], 'the two facts are not independent');
}

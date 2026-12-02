// Case testing/T431 tests: testing/F181
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const need = () => assert.ok(existsSync(join(pkg, 'lib/interfaces.mjs')), 'lib/interfaces.mjs is absent');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);

const cases = [{ id: 'x/T1', file: 'T1.test.mjs', tests: ['x/F1'], parked: false }];
const test = (file, name) => ({ id: `${file} > ${name}`, file, path: [], name, role: 'leaf', actual: 'GREEN', case: null });
const report = (complete = true) => ({
  schema: 'kaal-testing/run-report@1', counts: { GREEN: 1, RED: 0, UNKNOWN: 0 }, diagnostics: [],
  tests: [test('T1.test.mjs', 'x/T1')],
  execution: { complete, timeoutMs: 1000, node: '24.0.0', files: ['T1.test.mjs'], problems: complete ? [] : [{ file: 'T1.test.mjs', kind: 'timeout', detail: 'stopped' }] },
});
const make = (extra) => ({ report: report(), requested: ['T1.test.mjs'], cases, findings: [], producedBy: 'a run', ...extra });
const at = (record, path) => path.split('.').reduce((o, k) => o?.[k], record);

export const id = 'testing/T431';
export const tests = ['testing/F181'];
export const title = 'testing/F181 a reader that knows only the declared facts of the observation record can tell runs on different identities apart and which of them were complete and intact, and Testing counts nothing';

export async function run() {
  need();
  const { interfaces } = await load('lib/interfaces.mjs');
  const { assembleObservation } = await load('lib/observation.mjs');
  const entry = interfaces().interfaces.find((e) => e.id === 'observation');
  assert.deepEqual(entry.facts, ['evidence.revision', 'evidence.expectedRevision', 'evidence.runId', 'evidence.producedBy', 'evidence.execution.complete', 'evidence.intact'], 'the observation entry does not list exactly the six facts');

  const records = [
    assembleObservation(make({ revision: 'rev-1', expectedRevision: 'rev-1', runId: 'run-1' })),
    assembleObservation(make({ revision: 'rev-2', expectedRevision: 'rev-2', runId: 'run-2' })),
    assembleObservation(make({ report: report(false), revision: 'rev-3', expectedRevision: 'rev-3', runId: 'run-3' })),
    assembleObservation(make({ revision: 'rev-4', expectedRevision: 'rev-5', runId: 'run-4' })),
  ];
  const facts = records.map((r) => Object.fromEntries(entry.facts.map((p) => [p, at(r, p)])));
  for (const f of facts) {
    for (const p of entry.facts.slice(0, 4)) assert.ok(typeof f[p] === 'string' && f[p] !== '', `${p} is not a string fact`);
    assert.equal(typeof f['evidence.execution.complete'], 'boolean', 'evidence.execution.complete is not a boolean fact');
  }
  assert.deepEqual(facts.map((f) => f['evidence.runId']), ['run-1', 'run-2', 'run-3', 'run-4'], 'the runs cannot be told apart by their facts');

  const usable = facts.filter((f) => f['evidence.execution.complete'] && f['evidence.revision'] === f['evidence.expectedRevision']);
  assert.deepEqual(usable.map((f) => f['evidence.revision']), ['rev-1', 'rev-2'], 'an incomplete run or a record of other content than the examined one reads as usable from its facts');

  for (const k of ['count', 'runs', 'enough', 'ready']) assert.ok(!(k in entry), `the observation entry carries ${k}: Testing counts nothing`);
  for (const r of records) assert.ok(!('count' in r.evidence) && !('runs' in r.evidence), 'a record counts runs');
}

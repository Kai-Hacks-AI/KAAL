// Case testing/T2215 tests: testing/F178, testing/F179
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);
const h = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);

// The declaration as C85 first declared it (the base of the amendment): identity, schema and reach of each entry, and the guarantees of the run report and the exit.
// The amendment adds fields and one fact path; it changes none of these.
const BASE = {
  order: ['run-report', 'expectations', 'observation', 'identity', 'exit'],
  entries: { 'run-report': '510828d8a99eb0e5', expectations: '134a20aae99f611f', observation: 'd4a35d9072e50555', identity: 'bbfeba47f8afbb09', exit: '5fb363dbecd9a15d' },
  runReportGuarantees: '94d826b529a19938',
  exitGuarantees: 'dd9a63a088b7603b',
};

export const id = 'testing/T2215';
export const tests = ['testing/F178', 'testing/F179'];
export const title = 'testing/F178 the amendment keeps the declared interfaces: the same entries in the same order, the same schemas and reach, the same run report and exit guarantees; the observation facts only gain one path';

export async function run() {
  assert.ok(existsSync(join(pkg, 'lib/interfaces.mjs')), 'lib/interfaces.mjs is absent');
  const { interfaces } = await load('lib/interfaces.mjs');
  const d = interfaces();
  assert.equal(d.schema, 'kaal-testing/interfaces@1');
  assert.deepEqual(d.interfaces.map((e) => e.id), BASE.order, 'the entries or their order changed');
  for (const e of d.interfaces) assert.equal(h({ id: e.id, schema: e.schema, via: e.via }), BASE.entries[e.id], `${e.id}: schema or reach changed`);
  assert.equal(h(d.interfaces.find((e) => e.id === 'run-report').guarantees), BASE.runReportGuarantees, 'the run report guarantees changed');
  assert.equal(h(d.interfaces.find((e) => e.id === 'exit').guarantees), BASE.exitGuarantees, 'the exit guarantees changed');
  // the observation facts: the first four and `evidence.execution.complete` keep their paths, in order; one path is added
  const facts = d.interfaces.find((e) => e.id === 'observation').facts;
  assert.deepEqual(facts.slice(0, 5), ['evidence.revision', 'evidence.expectedRevision', 'evidence.runId', 'evidence.producedBy', 'evidence.execution.complete']);
  assert.deepEqual(facts.slice(5), ['evidence.intact']);
  // the package still exports what the entries reach
  const pj = JSON.parse((await import('node:fs')).readFileSync(join(pkg, 'package.json'), 'utf8'));
  for (const e of d.interfaces) for (const name of e.via.exports) {
    const [spec] = name.split('#');
    assert.ok(pj.exports[`./${spec.split('/').slice(1).join('/')}`], `${name}: the export is not in the exports map`);
  }
}

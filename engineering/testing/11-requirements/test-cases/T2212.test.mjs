// Case testing/T2212 tests: testing/F180
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);
const HEX = /^[0-9a-f]{64}$/;
const head = "export const id = 'x/T1';\nexport const tests = ['x/F1'];\n";
const FILES = {
  recognised: `${head}import assert from 'node:assert/strict';\nexport async function run() {\n  assert.equal(1 + 1, 2);\n}\n`,
  // The scanner supports this language and framework family, and finds no call it recognises: other assertion libraries, helpers, external harnesses.
  otherLibrary: `${head}import { expect } from 'some-library';\nexport async function run() {\n  expect(1 + 1).toBe(2);\n}\n`,
  helper: `${head}import { check } from './helper.mjs';\nexport async function run() {\n  check(1 + 1);\n}\n`,
  externalHarness: `${head}import { spawnSync } from 'node:child_process';\nexport async function run() {\n  const r = spawnSync('harness', ['--spec', 'x.md']);\n  if (r.status !== 0) throw new Error('harness');\n}\n`,
};

export const id = 'testing/T2212';
export const tests = ['testing/F180'];
export const title = 'testing/F180 a fingerprint names the scanner that read the file and how far it covers: a count of zero from a Case the scanner could not read is not "no assertions", and a language without a scanner has no count';

export async function run() {
  assert.ok(existsSync(join(pkg, 'lib/cases.mjs')), 'lib/cases.mjs is absent');
  const { collectCases, fingerprint } = await load('lib/cases.mjs');
  const { assembleObservation } = await load('lib/observation.mjs');
  const root = mkdtempSync(join(tmpdir(), 'kaal-c85-cov-'));
  try {
    const got = {};
    for (const [name, text] of Object.entries(FILES)) {
      const dir = join(root, name);
      mkdirSync(dir);
      writeFileSync(join(dir, 'T1.test.mjs'), text);
      const { cases } = await collectCases(dir);
      assert.equal(cases.length, 1, `${name}: the Case is not listed`);
      got[name] = cases[0].fingerprint;
      assert.deepEqual(Object.keys(got[name]).sort(), ['assertions', 'count', 'coverage', 'file', 'scanner'], `${name}: the fingerprint has another shape`);
      assert.match(got[name].file, HEX, `${name}: file is not a digest`);
    }
    assert.equal(got.recognised.coverage, 'recognised');
    assert.equal(got.recognised.scanner, 'javascript-node-assert@1');
    assert.ok(got.recognised.count >= 1);
    assert.match(got.recognised.assertions, HEX);
    for (const name of ['otherLibrary', 'helper', 'externalHarness']) {
      assert.equal(got[name].coverage, 'none-recognised', `${name}: a Case with no recognised assertion is not marked none-recognised`);
      assert.equal(got[name].scanner, 'javascript-node-assert@1', `${name}: the scanner that read it is not named`);
      assert.equal(got[name].count, 0, `${name}: the count is not zero`);
      assert.match(got[name].assertions, HEX);
    }
    // A language that no declared scanner reads has no assertions fingerprint and no count: never a zero.
    const rust = await fingerprint('#[test]\nfn adds() { assert_eq!(1 + 1, 2); }\n', 'adds.rs');
    assert.deepEqual(rust.assertions, null, 'an unsupported file has an assertions fingerprint');
    assert.equal(rust.count, null, 'an unsupported file has a count');
    assert.equal(rust.scanner, null);
    assert.equal(rust.coverage, 'unsupported');
    assert.match(rust.file, HEX, 'an unsupported file still has a file digest');
    const cs = await fingerprint('[Fact] public void Adds() { Assert.Equal(2, 1 + 1); }', 'Adds.cs');
    assert.equal(cs.coverage, 'unsupported');
    // The fingerprint reaches the observation record with its coverage, by Case id.
    const rec = assembleObservation({
      report: { schema: 'kaal-testing/run-report@1', counts: { GREEN: 0, RED: 0, UNKNOWN: 0 }, diagnostics: [], tests: [], execution: { complete: true, timeoutMs: 1000, node: '24.0.0', files: [], problems: [] } },
      requested: [], cases: [{ id: 'x/T1', file: 'T1.test.mjs', tests: ['x/F1'], parked: false, fingerprint: got.helper }], findings: [], revision: 'r', expectedRevision: 'r', runId: 'run', producedBy: 'a run',
    });
    assert.equal(rec.evidence.fingerprints['x/T1'].coverage, 'none-recognised', 'the record does not carry the coverage');
  } finally { rmSync(root, { recursive: true, force: true }); }
}

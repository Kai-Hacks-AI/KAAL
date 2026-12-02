// Case testing/T430 tests: testing/F180
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);
const HEX = /^[0-9a-f]{64}$/;

const caseFile = (body) => `export const id = 'x/T1';\nexport const tests = ['x/F1'];\nimport assert from 'node:assert/strict';\nexport async function run() {\n${body}\n}\n`;
const BASE = caseFile("  assert.equal(1 + 1, 2, 'sum');\n  assert.deepEqual([1], [1]);");
const VARIANTS = {
  base: BASE,
  reformatted: caseFile("  // the sum\n  assert.equal(\n    1 + 1,\n    2,\n    'sum'\n  );\n\n  /* the list */ assert.deepEqual( [1], [1] );"),
  removed: caseFile("  assert.equal(1 + 1, 2, 'sum');"),
  changed: caseFile("  assert.equal(1 + 1, 3, 'sum');\n  assert.deepEqual([1], [1]);"),
  lookalike: caseFile("  assert.equal(1 + 1, 2, 'sum');\n  assert.deepEqual([1], [1]);\n  const s = \"assert.ok(false)\"; const r = /assert\\.ok\\(\\)/; const t = `assert.ok(${s.length})`;\n  // assert.ok(false)\n  /* assert.ok(false) */"),
  inTemplate: caseFile("  assert.equal(1 + 1, 2, 'sum');\n  assert.deepEqual([1], [1]);\n  const t = `${assert.ok(true)}`;"),
};

export const id = 'testing/T430';
export const tests = ['testing/F180'];
export const title = 'testing/F180 each Case has a fingerprint of its file, of its assertions and a count of them, which moves as an edit of the assertions moves it and not as a reformatting does, and the observation record carries them by Case id';

export async function run() {
  assert.ok(existsSync(join(pkg, 'lib/cases.mjs')), 'lib/cases.mjs is absent');
  const { collectCases } = await load('lib/cases.mjs');
  const { assembleObservation } = await load('lib/observation.mjs');
  const root = mkdtempSync(join(tmpdir(), 'kaal-c85-fp-'));
  try {
    const got = {};
    for (const [name, text] of Object.entries(VARIANTS)) {
      const dir = join(root, name);
      mkdirSync(dir);
      writeFileSync(join(dir, 'T1.test.mjs'), text);
      const { cases } = await collectCases(dir);
      assert.equal(cases.length, 1, `${name}: the Case is not listed`);
      const fp = cases[0].fingerprint;
      assert.ok(fp, `${name}: the listed Case has no fingerprint`);
      assert.deepEqual(Object.keys(fp).sort(), ['assertions', 'count', 'coverage', 'file', 'scanner'], `${name}: the fingerprint has another shape`);
      assert.match(fp.file, HEX);
      assert.match(fp.assertions, HEX);
      assert.ok(Number.isInteger(fp.count) && fp.count >= 0);
      got[name] = fp;
    }
    assert.equal(got.base.count, 2, 'the two assertions of the base Case are not counted');
    assert.deepEqual((await collectCases(join(root, 'base'))).cases[0].fingerprint, got.base, 'the same bytes give another fingerprint');

    assert.notEqual(got.reformatted.file, got.base.file, 'a reformatted Case has the same file fingerprint');
    assert.equal(got.reformatted.assertions, got.base.assertions, 'reformatting and comments moved the assertions fingerprint');
    assert.equal(got.reformatted.count, got.base.count);

    assert.equal(got.removed.count, got.base.count - 1, 'a removed assertion does not lower the count');
    assert.notEqual(got.removed.assertions, got.base.assertions, 'a removed assertion did not move the assertions fingerprint');

    assert.equal(got.changed.count, got.base.count, 'a changed value changed the count');
    assert.notEqual(got.changed.assertions, got.base.assertions, 'a changed expected value did not move the assertions fingerprint');

    assert.equal(got.lookalike.count, got.base.count, 'text in a string, a regular expression, a template, a line comment or a block comment was counted as an assertion');
    assert.equal(got.lookalike.assertions, got.base.assertions);

    assert.equal(got.inTemplate.count, got.base.count + 1, 'an assertion inside ${} of a template is code and is not counted');

    const dup = join(root, 'dup');
    mkdirSync(dup);
    writeFileSync(join(dup, 'T1.test.mjs'), BASE);
    writeFileSync(join(dup, 'T1.red.mjs'), BASE);
    const d = await collectCases(dup);
    assert.deepEqual(d.cases, [], 'a duplicated id is listed');
    assert.ok(d.findings.some((f) => f.kind === 'duplicate-id'));

    const { cases, findings } = await collectCases(join(root, 'base'));
    const report = {
      schema: 'kaal-testing/run-report@1', counts: { GREEN: 1, RED: 0, UNKNOWN: 0 }, diagnostics: [],
      tests: [{ id: 'T1.test.mjs > x/T1', file: 'T1.test.mjs', path: [], name: 'x/T1', role: 'leaf', actual: 'GREEN', case: null }],
      execution: { complete: true, timeoutMs: 1000, node: '24.0.0', files: ['T1.test.mjs'], problems: [] },
    };
    const base = { report, requested: ['T1.test.mjs'], cases, findings, runId: 'r', producedBy: 't' };
    const same = assembleObservation({ ...base, revision: 'a', expectedRevision: 'a' });
    assert.deepEqual(same.evidence.fingerprints, { 'x/T1': got.base }, 'the record does not carry the fingerprints by Case id');
    const other = assembleObservation({ ...base, revision: 'a', expectedRevision: 'b' });
    assert.deepEqual(other.observed, { 'x/T1': 'UNKNOWN' });
    assert.deepEqual(other.evidence.fingerprints, { 'x/T1': got.base }, 'an identity finding removed the fingerprints, which describe the files and not the run');
  } finally { rmSync(root, { recursive: true, force: true }); }
}

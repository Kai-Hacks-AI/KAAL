// Case testing/T429 tests: testing/F179
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const need = () => assert.ok(existsSync(join(pkg, 'lib/interfaces.mjs')), 'lib/interfaces.mjs is absent');
const bin = (args) => spawnSync(process.execPath, [join(pkg, 'bin/kaal-testing.mjs'), ...args], { encoding: 'utf8' });
const load = (path) => import(pathToFileURL(join(pkg, path)).href);

export const id = 'testing/T429';
export const tests = ['testing/F179'];
export const title = 'testing/F179 every declared interface holds on the package as shipped: its exports resolve through the exports map, its producer gives a document of the declared schema, its commands exit as declared';

export async function run() {
  need();
  const pj = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
  const { interfaces } = await load('lib/interfaces.mjs');
  const root = mkdtempSync(join(tmpdir(), 'kaal-c85-hold-'));
  try {
    writeFileSync(join(root, 'f.test.mjs'), "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('red', () => assert.equal(1, 2));\ntest('green', () => {});\n");
    const { runCases } = await load(pj.exports['./run']);
    const { compareExpectations } = await load(pj.exports['./expectations']);
    const { assembleObservation } = await load(pj.exports['./observation']);
    const report = await runCases({ files: ['f.test.mjs'], root });
    const producers = {
      'run-report': () => report,
      expectations: () => compareExpectations(report, { schema: 'kaal-testing/expected-failures@1', expected: [{ id: 'f.test.mjs > red' }] }),
      observation: () => assembleObservation({ report, requested: ['f.test.mjs'], cases: [], findings: [], revision: 'r1', expectedRevision: 'r1', runId: 'run-1', producedBy: 'test' }),
    };

    for (const e of interfaces().interfaces) {
      for (const x of e.via.exports) {
        const [specifier, name] = x.split('#');
        const mapped = pj.exports[`./${specifier.replace(/^kaal-testing\//, '')}`];
        assert.ok(mapped, `${e.id}: ${specifier} is not in the exports map`);
        assert.equal(typeof (await load(mapped))[name], 'function', `${e.id}: ${x} is not an exported function`);
      }
      if (e.schema !== null) {
        assert.ok(producers[e.id], `${e.id} declares a schema and this Case has no producer for it: a declaration without proof`);
        assert.equal(producers[e.id]().schema, e.schema, `${e.id}: the producer's document is not of the declared schema`);
      }
      for (const c of e.via.commands) {
        const r = bin([c.replace(/^kaal-testing /, '')]);
        assert.equal(r.status, 2, `${e.id}: ${c} with no arguments does not exit 2`);
        assert.match(r.stderr, /usage/, `${e.id}: ${c} prints no usage`);
      }
    }

    const fixtures = {
      'g.test.mjs': "import test from 'node:test';\ntest('green', () => {});\n",
      'rs.test.mjs': "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('red', () => assert.equal(1, 2));\ntest('skipped', { skip: true }, () => {});\n",
      'h.test.mjs': "setInterval(() => {}, 1000);\n",
      'e.test.mjs': "export const nothing = true;\n",
      's.test.mjs': "import test from 'node:test';\ntest('green', () => {});\ntest('skipped', { skip: true }, () => {});\n",
    };
    for (const [name, text] of Object.entries(fixtures)) writeFileSync(join(root, name), text);
    const ran = (file) => bin(['run', '--root', root, file]);
    const red = ran('f.test.mjs');
    assert.equal(red.status, 1, `run exits ${red.status} on a report with a RED test`);
    assert.equal(JSON.parse(red.stdout).counts.RED, 1, 'a RED report is not written before the exit');
    const green = ran('g.test.mjs');
    assert.equal(green.status, 0, `run exits ${green.status} when every test is GREEN`);
    assert.equal(JSON.parse(green.stdout).counts.GREEN, 1, 'a GREEN report is not written before the exit');
    const unknown = ran('s.test.mjs');
    assert.equal(unknown.status, 3, `run exits ${unknown.status} when nothing is RED and a test is UNKNOWN`);
    assert.equal(JSON.parse(unknown.stdout).counts.UNKNOWN, 1, 'an UNKNOWN report is not written before the exit');
    const none = ran('e.test.mjs');
    assert.equal(none.status, 3, `run exits ${none.status} when the only file has no test`);
    const both = ran('rs.test.mjs');
    assert.equal(both.status, 1, `run exits ${both.status} when a test is RED and another UNKNOWN: RED outranks`);
    const stopped = bin(['run', '--root', root, '--timeout', '1500', 'g.test.mjs', 'h.test.mjs']);
    assert.equal(stopped.status, 3, `run exits ${stopped.status} when every test is GREEN and a file was stopped`);
    assert.equal(JSON.parse(stopped.stdout).execution.complete, false, 'the stopped run is not marked incomplete');
    const bad = bin(['run', '--root', root, '--timeout', '0', 'g.test.mjs']);
    assert.equal(bad.status, 2, `run exits ${bad.status} on invalid input`);
    assert.equal(bad.stdout, '', 'invalid input writes no report');
    const exit = interfaces().interfaces.find((e) => e.id === 'exit');
    assert.ok(exit, 'there is no exit entry');
    const said = exit.guarantees.join(' ');
    for (const code of ['0', '1', '2', '3']) assert.match(said, new RegExp(`\\b${code}\\b`), `the exit entry does not say what ${code} means`);
    assert.ok(exit.never.some((s) => /acceptab/i.test(s)), 'the exit entry does not say that no exit code says whether a result is acceptable');
  } finally { rmSync(root, { recursive: true, force: true }); }
}

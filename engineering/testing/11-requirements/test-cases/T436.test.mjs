// Case testing/T436 tests: testing/F184
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);

const test = (id, actual) => ({ id, file: 'f.test.mjs', path: [], name: id, role: 'leaf', actual, case: null });
const report = (platform, tests) => ({
  schema: 'kaal-testing/run-report@1', counts: { GREEN: 0, RED: 0, UNKNOWN: 0 }, diagnostics: [], tests,
  execution: { complete: true, timeoutMs: 1000, node: '24.0.0', ...(platform ? { platform } : {}), files: ['f.test.mjs'], problems: [] },
});

export const id = 'testing/T436';
export const tests = ['testing/F184'];
export const title = 'testing/F184 a run report says which platform it ran on, and a comparison of two reports says which platform each was from, and nothing else of either changes';

export async function run() {
  const { runCases, compareReports } = await load('lib/run.mjs');
  const root = mkdtempSync(join(tmpdir(), 'kaal-c86-plat-'));
  try {
    writeFileSync(join(root, 'f.test.mjs'), "import test from 'node:test';\ntest('a', () => {});\n");
    const r = await runCases({ files: ['f.test.mjs'], root });
    assert.equal(r.execution.platform, process.platform, 'the report does not state the platform it ran on');
    assert.deepEqual(Object.keys(r.execution).sort(), ['complete', 'files', 'node', 'platform', 'problems', 'timeoutMs'], 'the execution of the report gained or lost another member');
    assert.deepEqual(Object.keys(r).sort(), ['counts', 'diagnostics', 'execution', 'schema', 'tests']);
  } finally { rmSync(root, { recursive: true, force: true }); }

  const linux = report('linux', [test('a', 'GREEN'), test('b', 'GREEN')]);
  const win = report('win32', [test('a', 'GREEN'), test('b', 'RED')]);
  const c = compareReports(linux, win);
  assert.deepEqual(c.platforms, { base: 'linux', head: 'win32' }, 'the comparison does not say which platform each report was from');
  assert.deepEqual(c.changed, [{ id: 'b', from: 'GREEN', to: 'RED' }], 'what the other platform found is not listed as changed');
  assert.deepEqual(compareReports(report(undefined, [test('a', 'GREEN')]), win).platforms, { base: null, head: 'win32' }, 'a report with no platform is not null');
  assert.deepEqual(Object.keys(c).sort(), ['added', 'changed', 'complete', 'diagnostics', 'platforms', 'problems', 'removed'], 'the comparison gained or lost another member');
}

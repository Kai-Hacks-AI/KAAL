// Case controls/T2073 tests: controls/F267
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2073';
export const tests = ['controls/F267'];
export const title = 'judgeShimCallers names each file that imports a shim as a sorted unique path>shim finding, by static, dynamic and re-export imports, ignores the library path, a longer name and the imports of a shim file itself, and is UNKNOWN for an incomplete scan or a malformed input';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/shim-callers.mjs');
  assert.ok(existsSync(file), 'scripts/shim-callers.mjs is absent');
  const { judgeShimCallers: j } = await import(pathToFileURL(file).href);
  const shims = ['s/scripts/a.mjs', 's/scripts/b.mjs'];
  const base = { complete: true, shims };
  assert.deepEqual(j({ ...base, files: [] }), { verdict: 'PASS', findings: [] }, 'no file is not a pass with no findings');
  const clean = j({ ...base, files: [{ path: 'x.mjs', text: "import { f } from '../s/scripts/lib/a.mjs';\nimport g from '../s/scripts/aa.mjs';\nimport h from './s/scripts/a.mjs.map';" }] });
  assert.deepEqual(clean, { verdict: 'PASS', findings: [] }, 'the library path or a longer name is a caller');
  const bad = j({ ...base, files: [
    { path: 'z/one.mjs', text: "import { f } from '../../s/scripts/a.mjs';" },
    { path: 'z/two.mjs', text: "const m = await import('../s/scripts/b.mjs');" },
    { path: 'a/three.mjs', text: "export { f } from 's/scripts/a.mjs';\nimport { g } from 'x/s/scripts/a.mjs';" },
    { path: 'a/four.mjs', text: "import '../s/scripts/b.mjs';" },
  ] });
  assert.equal(bad.verdict, 'FAIL'); assert.equal(bad.reason, 'shim-caller');
  assert.deepEqual(bad.findings, ['a/four.mjs>s/scripts/b.mjs', 'a/three.mjs>s/scripts/a.mjs', 'z/one.mjs>s/scripts/a.mjs', 'z/two.mjs>s/scripts/b.mjs'], 'the findings are not the sorted unique path>shim of the callers');
  const swapped = j({ ...base, files: [...[{ path: 'a/four.mjs', text: "import '../s/scripts/b.mjs';" }, { path: 'z/one.mjs', text: "import { f } from '../../s/scripts/a.mjs';" }]].reverse() });
  assert.deepEqual(swapped.findings, ['a/four.mjs>s/scripts/b.mjs', 'z/one.mjs>s/scripts/a.mjs'], 'the order of the files changes the answer');
  const self = j({ ...base, files: [{ path: 'pkg/s/scripts/a.mjs', text: "import { f } from 'x/s/scripts/a.mjs';\nimport { g } from 'x/s/scripts/b.mjs';" }, { path: 's/scripts/b.mjs', text: "import h from 'y/s/scripts/b.mjs';" }, { path: 'other/a.mjs', text: "import { f } from 'x/s/scripts/a.mjs';" }, { path: 'xs/scripts/a.mjs', text: "import { f } from 'x/s/scripts/a.mjs';" }] });
  assert.deepEqual(self.findings, ['other/a.mjs>s/scripts/a.mjs', 'pkg/s/scripts/a.mjs>s/scripts/b.mjs', 'xs/scripts/a.mjs>s/scripts/a.mjs'], 'a shim is its own caller, or a shim is not a caller of another shim');
  const twice = j({ ...base, files: [{ path: 'q.mjs', text: "import a from 's/scripts/a.mjs';\nimport b from 's/scripts/a.mjs';" }] });
  assert.deepEqual(twice.findings, ['q.mjs>s/scripts/a.mjs'], 'a caller that imports a shim twice is two findings');
  for (const input of [{ ...base, complete: false, files: [] }, { ...base, complete: undefined, files: [] }]) assert.deepEqual(j(input), { verdict: 'UNKNOWN', reason: 'scan-incomplete', findings: [] }, 'an incomplete scan is not UNKNOWN scan-incomplete');
  for (const input of [{ complete: true, shims: 'x', files: [] }, { complete: true, shims: ['a', 'a'], files: [] }, { complete: true, shims: [''], files: [] }, { complete: true, shims, files: 'x' }, { complete: true, shims, files: [{ path: '', text: '' }] }, { complete: true, shims, files: [{ path: 'p' }] }, { complete: true, shims, files: [null] }, undefined]) assert.deepEqual(j(input), { verdict: 'UNKNOWN', reason: input === undefined ? 'scan-incomplete' : 'could-not-judge', findings: [] }, `a malformed input is not UNKNOWN: ${JSON.stringify(input)}`);
}

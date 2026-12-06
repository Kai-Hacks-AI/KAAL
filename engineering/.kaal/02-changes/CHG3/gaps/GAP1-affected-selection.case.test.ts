/*---
id: TC7
guid: 49d87d45-1e2d-4fc6-803e-9e7a150abffd
verifies: [79b0e8df-0e5a-40ce-91c9-ec4df47624c4]
---*/
// Change Case of CHG3: it dies with the Change. It runs the selection's public command on its own fixtures and reads its output only.
// The selection: node affected-packages.mjs <changed-paths-file> <root>. One changed path per line; prints affected package names, one per line.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const select = new URL('../../../ci/affected-packages.mjs', import.meta.url);

test('GAP1: the affected packages are those under packages/<name> that the changed paths touch and that exist, once each', () => {
  const root = mkdtempSync(join(tmpdir(), 'kaal-select-'));
  try {
    for (const p of ['packages/kaal-a', 'packages/kaal-b', 'packages/kaal-c']) mkdirSync(join(root, p), { recursive: true });
    writeFileSync(join(root, 'changed.txt'), [
      'packages/kaal-b/02-changes/CHG1/plan.md',
      'packages/kaal-a/src/x.ts',
      'packages/kaal-a/README.md',
      'packages/kaal-gone/y.md',      // deleted by the pull request: its folder is not in the merge result
      'packages/README.md',           // a file in packages/ itself, not a package
      'engineering/.kaal/config/publishing.json',
      '.github/workflows/x.yml',
    ].join('\n') + '\n');
    const out = spawnSync(process.execPath, [select.pathname, join(root, 'changed.txt'), root], { encoding: 'utf8' });
    assert.equal(out.status, 0, out.stderr);
    assert.deepEqual(out.stdout.split('\n').filter(Boolean), ['kaal-a', 'kaal-b']);
    writeFileSync(join(root, 'none.txt'), 'engineering/foo.md\n.github/workflows/x.yml\n');
    const none = spawnSync(process.execPath, [select.pathname, join(root, 'none.txt'), root], { encoding: 'utf8' });
    assert.equal(none.status, 0, none.stderr);
    assert.deepEqual(none.stdout.split('\n').filter(Boolean), [], 'a pull request that touches no package selects none');
  } finally { rmSync(root, { recursive: true, force: true }); }
});

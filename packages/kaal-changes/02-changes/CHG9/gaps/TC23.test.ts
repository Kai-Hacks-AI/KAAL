/*---
id: TC23
guid: 5687c0f2-66a3-4d92-be10-f318f4cd50ff
verifies: [9cc20723-be4a-474b-b09f-d53ca3dfed52]
---*/
// Change Test Case of CHG9: it verifies the delta of GAP1 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the command lists the Changes of the package.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const script = join(pkg, '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');

test('TC23: the command lists the Changes of this package, this Change among them', () => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, 'list', '--package', pkg], { encoding: 'utf8', env });
  assert.equal(r.status, 0, 'list is a command of the package');
  const ids = JSON.parse(r.stdout).detail.changes.map((c: { id: string }) => c.id);
  assert.ok(ids.includes('CHG9'), 'CHG9 is listed');
});

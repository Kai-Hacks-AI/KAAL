/*---
id: TC404
guid: d9fb8a29-34b3-4789-a313-2f04ec55d713
verifies: [b557955d-0e16-4bc3-97e7-79a992bf3302]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('GAP4 is closed', () => {
  const root = readJson(join(repo, 'package.json'));
  assert.ok(root?.workspaces, 'root package.json is readable');
  assert.ok(!root.workspaces.includes('packages/kaal-controls'), 'the workspace entry is retired');
  assert.ok(!String(root.scripts?.['test:engineering']).includes('placement/lane'), 'the lane step is retired');
  assert.ok(!existsSync(join(repo, 'engineering', 'placement')), 'the placement lane is retired');
  const lock = readFileSync(join(repo, 'package-lock.json'), 'utf8');
  assert.ok(!/"packages\/kaal-controls"/.test(lock), 'the lock entry is retired');
  assert.ok(!/"node_modules\/@kaihacksai\/kaal-controls"/.test(lock), 'the lock link is retired');
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', 'test/cases.test.mjs'], { cwd: join(repo, 'packages', 'kaal-controls.old'), env, encoding: 'utf8' });
  assert.equal(r.status, 0, 'the remaining legacy Cases are GREEN');
});

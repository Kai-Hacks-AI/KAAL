/*---
id: TC304
guid: e3b12f04-342b-4ef3-94cf-87f7fabf3dc9
verifies: [f070f894-1e8a-45e1-a6e7-e344f0f0c73a]
---*/
// Target Case, RED until the DO delivers the move.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('REQ4: repair', () => {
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

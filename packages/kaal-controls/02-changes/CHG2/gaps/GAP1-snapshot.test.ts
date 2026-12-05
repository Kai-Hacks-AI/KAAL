/*---
id: TC401
guid: aaa900eb-502d-47df-ab8f-f638ef78a6ef
verifies: [147f1116-08d1-4a70-8a20-97d6f8fb105e]
---*/
// Change Case: it lives in the Change, verifies the gap on its own and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256, isKnowledge, destination } from './support.ts';

test('GAP1 is closed', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s, 'snapshot.json exists');
  assert.match(String(s.commit), /^[0-9a-f]{40}$/);
  assert.ok(typeof s.tag === 'string' && s.tag.length > 0, 'a tag is named');
  assert.match(String(s.tree), /^[0-9a-f]{40}$/);
  const paths = Object.keys(s.files ?? {});
  assert.ok(paths.some((p) => p.startsWith('packages/kaal-controls/')), 'the legacy package is in scope');
  assert.ok(paths.some((p) => p.startsWith('engineering/placement/')), 'the placement lane is in scope');
  assert.ok(paths.includes('engineering/release-management/00-changes/C131-triggers-baseline-file/T1419.test.mjs'), 'T1419 is in scope');
  assert.ok(paths.includes('engineering/release-management/00-changes/C134-ratchet-history-adoption/T1523.test.mjs'), 'T1523 is in scope');
});

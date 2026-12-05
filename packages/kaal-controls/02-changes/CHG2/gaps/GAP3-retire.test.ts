/*---
id: TC403
guid: c1a3803f-dd64-4146-989b-9df5dc3ace28
verifies: [c65fc8a1-5aa0-484b-b446-c666190173a8]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('GAP3 is closed', () => {
  const r = readJson(join(change, 'retired.json'));
  assert.ok(r && typeof r.reason === 'string' && r.reason.length > 0, 'retired.json states why');
  const all: string[] = [...(r?.legacy ?? []), ...(r?.elsewhere ?? [])];
  assert.ok(all.length >= 95, 'the register lists the retired Cases');
  for (const path of all) assert.ok(!existsSync(join(repo, path)), `${path} is retired`);
});

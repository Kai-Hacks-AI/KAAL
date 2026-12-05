/*---
id: TC303
guid: 75054697-d5a1-485d-bdb8-87cefcc2b0ee
verifies: [6d2373c9-c05f-4ab4-a49d-3d626606b2a3]
---*/
// Target Case, RED until the DO delivers the move.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('REQ3: retire', () => {
  const r = readJson(join(change, 'retired.json'));
  assert.ok(r && typeof r.reason === 'string' && r.reason.length > 0, 'retired.json states why');
  const all: string[] = [...(r?.legacy ?? []), ...(r?.elsewhere ?? [])];
  assert.ok(all.length >= 95, 'the register lists the retired Cases');
  for (const path of all) assert.ok(!existsSync(join(repo, path)), `${path} is retired`);
});

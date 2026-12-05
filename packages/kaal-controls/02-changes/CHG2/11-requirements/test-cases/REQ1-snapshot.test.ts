/*---
id: TC301
guid: efe70f6b-fa86-4e00-ba9a-86822e2d1f4b
verifies: [1964bc4d-e5ec-46d2-aec1-f0ca73407e21]
---*/
// Target Case, RED until the DO delivers the move.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('REQ1: snapshot', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s, 'snapshot.json exists');
  assert.match(String(s.commit), /^[0-9a-f]{40}$/);
  assert.ok(typeof s.tag === 'string' && s.tag.length > 0, 'a tag is named');
  assert.match(String(s.tree), /^[0-9a-f]{40}$/);
  assert.ok(s.files && Object.keys(s.files).length > 100, 'every legacy file has a digest');
});

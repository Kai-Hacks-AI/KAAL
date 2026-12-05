/*---
id: TC402
guid: f9ceea9f-d103-40c5-910d-ab5a8ba40bce
verifies: [8550cac4-63c5-4dd8-8249-a074506eaa50]
---*/
// Change Case: it lives in the Change, verifies the gap on its own and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256, isKnowledge, destination, interim } from './support.ts';

test('GAP2 is closed', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s?.files, 'snapshot.json exists');
  const knowledge = Object.entries<string>(s.files).filter(([p]) => isKnowledge(p) && !interim(p));
  assert.ok(knowledge.length > 0, 'the scope holds its knowledge files');
  for (const [path, digest] of knowledge) assert.equal(sha256(join(repo, destination(path))), digest, `${path} is retained unchanged`);
});

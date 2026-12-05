/*---
id: TC302
guid: a7532043-93a9-4f65-b9b7-c79918237917
verifies: [a61259ff-51bf-4ca7-9ac4-f9160dd433ff]
---*/
// Target Case, RED until the DO delivers the retirement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256, isKnowledge, destination, interim } from './support.ts';

test('REQ2: knowledge', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s?.files, 'snapshot.json exists');
  const knowledge = Object.entries<string>(s.files).filter(([p]) => isKnowledge(p) && !interim(p));
  assert.ok(knowledge.length > 0, 'the scope holds its knowledge files');
  for (const [path, digest] of knowledge) assert.equal(sha256(join(repo, destination(path))), digest, `${path} is retained unchanged`);
});

/*---
id: TC23
guid: d0874e2c-f12e-4444-a587-09fc2d02c848
verifies: [e3fd7816-7b65-4f59-b6a3-e9931b38b911]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { packageRoot } from './fixtures/boots-build.ts';
import { treeDigest } from './fixtures/shares.ts';

// The digest of the shipped Skill (sorted paths and contents, as in SHARES' rehearsal) until PACKAGES' digest contract is used.
test('TC23 verifies REQ11: a recorded rehearsal ran against the digest of the Skill BOOTS ships', () => {
  const shipped = `sha256:${treeDigest(join(packageRoot, 'skills', 'kaal-boots'))}`;
  const runs = join(packageRoot, '20-learnings', 'rehearsals');
  const records = existsSync(runs)
    ? readdirSync(runs, { recursive: true }).map(String).filter(path => path.endsWith('run.json')).map(path => JSON.parse(readFileSync(join(runs, path), 'utf8')))
    : [];
  assert.ok(records.length > 0, 'a rehearsal run is recorded');
  assert.ok(records.some(record => record.skill?.digest === shipped), 'a recorded run names the digest of the shipped Skill');
});

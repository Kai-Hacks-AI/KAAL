/*---
id: TC402
guid: f9ceea9f-d103-40c5-910d-ab5a8ba40bce
verifies: [8550cac4-63c5-4dd8-8249-a074506eaa50]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('GAP2 is closed', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s?.files, 'snapshot.json exists');
  for (const [path, digest] of Object.entries<string>(s.files)) {
    const moved = join(repo, 'packages', 'kaal-controls.old', path);
    assert.ok(existsSync(moved), `${path} is in kaal-controls.old`);
    assert.equal(sha256(moved), digest, `${path} is unchanged`);
  }
  for (const legacy of ['00-changes', '01-intent', '02-requirements', '03-architecture', 'skills', 'test']) {
    assert.ok(!existsSync(join(repo, 'packages', 'kaal-controls', legacy)), `${legacy} left packages/kaal-controls`);
  }
});

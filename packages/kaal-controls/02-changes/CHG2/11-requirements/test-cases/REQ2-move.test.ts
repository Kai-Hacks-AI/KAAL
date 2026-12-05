/*---
id: TC302
guid: a7532043-93a9-4f65-b9b7-c79918237917
verifies: [a61259ff-51bf-4ca7-9ac4-f9160dd433ff]
---*/
// Target Case, RED until the DO delivers the move.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('REQ2: move', () => {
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

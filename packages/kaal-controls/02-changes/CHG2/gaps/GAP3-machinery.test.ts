/*---
id: TC403
guid: c1a3803f-dd64-4146-989b-9df5dc3ace28
verifies: [c65fc8a1-5aa0-484b-b446-c666190173a8]
---*/
// Change Case: it lives in the Change, verifies the gap on its own and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256, isKnowledge, destination, interim } from './support.ts';

test('GAP3 is closed', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s?.files, 'snapshot.json exists');
  const machinery = Object.keys(s.files).filter((p) => !isKnowledge(p) && !interim(p));
  assert.ok(machinery.length > 0, 'the scope holds machinery to retire');
  for (const path of machinery) assert.ok(!existsSync(join(repo, destination(path))), `${path} is retired`);
  for (const [path, digest] of Object.entries<string>(s.files).filter(([p]) => interim(p))) assert.equal(sha256(join(repo, path)), digest, `${path} stays in place unchanged`);
  assert.ok(!existsSync(join(repo, 'engineering', 'placement', 'lane')), 'the placement lane is retired');
  assert.ok(!existsSync(join(repo, 'packages', 'kaal-controls.old', 'package.json')), 'no second CONTROLS package remains');
});

/*---
id: TC303
guid: 75054697-d5a1-485d-bdb8-87cefcc2b0ee
verifies: [6d2373c9-c05f-4ab4-a49d-3d626606b2a3]
---*/
// Target Case, RED until the DO delivers the retirement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256, isKnowledge, destination, interim } from './support.ts';

test('REQ3: machinery', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s?.files, 'snapshot.json exists');
  const machinery = Object.keys(s.files).filter((p) => !isKnowledge(p) && !interim(p));
  assert.ok(machinery.length > 0, 'the scope holds machinery to retire');
  for (const path of machinery) assert.ok(!existsSync(join(repo, destination(path))), `${path} is retired`);
  for (const [path, digest] of Object.entries<string>(s.files).filter(([p]) => interim(p))) assert.equal(sha256(join(repo, path)), digest, `${path} stays in place unchanged`);
  assert.ok(!existsSync(join(repo, 'engineering', 'placement', 'lane')), 'the placement lane is retired');
  assert.ok(!existsSync(join(repo, 'packages', 'kaal-controls.old', 'package.json')), 'no second CONTROLS package remains');
});

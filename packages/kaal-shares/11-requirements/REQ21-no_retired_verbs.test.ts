/*---
id: TC322
guid: a0fba45a-8c2d-4354-a9c9-550e4e380274
verifies: [07185a14-0fed-4c04-b175-673d5aeb5cca]
---*/
// Target Case, RED until the DO removes the retired verb from the shipped files. It reads the built package only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { builtRoot } from './support.ts';

// A retired verb is named here by the requirement that retires it: REQ19 retired `check`.
const RETIRED = ['check'];

test('REQ21: no shipped file names a retired verb', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const found: string[] = [];
  const inspected: string[] = [];
  // Directories are skipped deliberately (a directory has no text). A file that cannot be read is NOT skipped: the read throws and the
  // Case fails, so missing inspection evidence can never pass.
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const rel = join(entry.parentPath, entry.name).slice(root.length + 1);
    const text = readFileSync(join(root, rel), 'utf8');
    inspected.push(rel);
    for (const verb of RETIRED) if (new RegExp('kaal-shares\\s+' + verb + '\\b').test(text)) found.push(rel + ' names ' + verb);
  }
  for (const must of ['skills/kaal-shares/SKILL.md', 'skills/kaal-shares/references/external-eval.json', 'package.json']) {
    assert.ok(inspected.includes(must), must + ' was inspected');
  }
  assert.deepEqual(found, [], 'no shipped file sends a reader to a retired verb');
});

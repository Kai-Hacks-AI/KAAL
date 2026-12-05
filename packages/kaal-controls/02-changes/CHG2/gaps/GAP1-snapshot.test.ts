/*---
id: TC401
guid: aaa900eb-502d-47df-ab8f-f638ef78a6ef
verifies: [147f1116-08d1-4a70-8a20-97d6f8fb105e]
---*/
// Change Case: it lives in the Change, verifies the gap on its own and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { change, repo, readJson, sha256, isKnowledge, destination, inScope } from './support.ts';

test('GAP1 is closed', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s, 'snapshot.json exists');
  assert.match(String(s.commit), /^[0-9a-f]{40}$/);
  assert.ok(typeof s.tag === 'string' && s.tag.length > 0, 'a tag is named');
  assert.match(String(s.tree), /^[0-9a-f]{40}$/);
  // The inventory is exhaustive: it is checked against the original tree, never against a count.
  const tagged = spawnSync('git', ['ls-tree', '-r', '--name-only', '-z', s.tag], { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 28 });
  assert.equal(tagged.status, 0, 'the tag resolves');
  assert.equal(spawnSync('git', ['rev-parse', `${s.tag}^{commit}`], { cwd: repo, encoding: 'utf8' }).stdout.trim(), s.commit, 'the tag names the recorded commit');
  assert.equal(spawnSync('git', ['rev-parse', `${s.tag}^{tree}`], { cwd: repo, encoding: 'utf8' }).stdout.trim(), s.tree, 'the tag names the recorded tree');
  const expected = tagged.stdout.split('\0').filter((p) => p && inScope(p)).sort();
  assert.ok(expected.length > 0, 'the tagged tree holds the scope');
  assert.deepEqual(Object.keys(s.files ?? {}).sort(), expected, 'the inventory is exactly the scope of the original tree');
  for (const path of expected) {
    const blob = spawnSync('git', ['show', `${s.tag}:${path}`], { cwd: repo, maxBuffer: 1 << 28 });
    assert.equal(createHash('sha256').update(blob.stdout).digest('hex'), s.files[path], `${path} digest matches the original`);
  }
});

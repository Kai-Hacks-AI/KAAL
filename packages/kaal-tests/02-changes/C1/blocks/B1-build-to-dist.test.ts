/*---
id: T-B1
guid: bc5a4330-49a3-4e4a-b5d6-ddb42c9ae6ce
verifies: [6eacdf31-11b7-479c-806a-dc99d6560f98]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks exactly the need the block declares; whether the need is open is this Case's outcome.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = join(import.meta.dirname, '..', '..', '..', '..', '..');

// B1 is the supplier's capability, shown on its own fixture, not kaal-tests' own dist
// (that is the target Case of NFR6). The supplier's Case for it must be present and GREEN:
// a declared TypeScript build gives a dist of compiled .js only, two clean builds give one
// content digest, the receipt names the compiler and exact version, and the packed output
// runs from node_modules on Node >=24. The supplier owns the compiler, its pinned version
// and how it is fetched and verified; the consumer supplies none of it.
test('B1: the supplier builds a declared TypeScript package into a reproducible, runnable dist', () => {
  const cases = join(repo, 'packages', 'kaal-packages', '11-requirements', 'test-cases');
  assert.ok(existsSync(cases), 'the supplier has target Cases');
  const found = readdirSync(cases).filter((f) => /declared-typescript-build/.test(f));
  assert.equal(found.length, 1, 'the supplier has a Case for a declared TypeScript build');
  assert.ok(Number(process.versions.node.split('.')[0]) >= 24, 'the run is on Node >=24');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(cases, found[0])], { encoding: 'utf8', env });
  assert.equal(r.status, 0, 'the supplier Case is GREEN');
  assert.match(r.stdout, /# skipped 0/, 'the supplier Case ran, it was not skipped');
});

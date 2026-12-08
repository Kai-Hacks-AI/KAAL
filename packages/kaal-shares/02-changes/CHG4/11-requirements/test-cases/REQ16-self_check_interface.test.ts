/*---
id: TC317
guid: 92190a12-c547-4495-86ec-426e963f94b2
verifies: [4eb4edd5-1347-457d-b54e-79217ca7176f]
---*/
// Target Case, RED until the DO states the self-check interface. It observes the built help and library only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { binRel, builtRoot, library } from './support.ts';

test('REQ16: help states the invocation and the outcome semantics', async () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const help = spawnSync(process.execPath, [join(root, binRel() ?? 'missing'), 'help'], { encoding: 'utf8', env });
  const s = await library(root);
  assert.equal(typeof s?.selfCheckHelp, 'function', 'the library exposes selfCheckHelp');
  for (const text of [help.stdout, String(s.selfCheckHelp())]) {
    assert.match(text, /verify self/, 'the invocation is stated');
    for (const outcome of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) assert.match(text, new RegExp(`\\b${outcome}\\b`), `${outcome} is described`);
    assert.match(text, /established/i, 'FAIL rests on an established fact, UNKNOWN on one that cannot be');
  }
  assert.equal(s.isHelpRequest(['verify', '--help']), true, 'verify --help is a help request');
});

/*---
id: TC673
guid: 3e863156-71af-4784-98ef-9ae6934209d9
verifies: [d2a95bd7-c4ee-4de8-9f65-e04559fe7ca0]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pkg, script, world } from './outdated-hint.fixture.ts';

test('GAP6: a reader that cannot run (no node) is UNKNOWN and exit 0, never a failed step', () => {
  const r = world(pkg('kaal-a', {}, { typescript: '5.9.3' })); const list = join(r, 'changed.txt'); writeFileSync(list, 'packages/kaal-a/x.md\n');
  const empty = mkdtempSync(join(tmpdir(), 'chg58-path-')); mkdirSync(empty, { recursive: true });
  const s = spawnSync('/bin/bash', [script, r, list], { encoding: 'utf8', env: { PATH: empty } });
  assert.equal(s.status, 0, s.stderr); assert.match(s.stdout, /^hint: UNKNOWN \(the reader could not run\)$/m); assert.ok(!/up to date/.test(s.stdout), s.stdout);
});
test('GAP6: a failure inside the reader is caught and reported the same way', () => {
  const r = world(pkg('kaal-a', {}, { typescript: '5.9.3' })); const list = join(r, 'changed.txt'); writeFileSync(list, 'packages/kaal-a/x.md\n');
  // a failing `node`: the reader is run, but it dies at once
  const bin = mkdtempSync(join(tmpdir(), 'chg58-bin-')); writeFileSync(join(bin, 'node'), '#!/bin/sh\nexit 7\n', { mode: 0o755 });
  const s = spawnSync('/bin/bash', [script, r, list], { encoding: 'utf8', env: { PATH: bin } });
  assert.equal(s.status, 0, s.stderr); assert.match(s.stdout, /^hint: UNKNOWN \(the reader could not run\)$/m);
});
test('GAP6: only incorrect invocation is non-zero', () => {
  const s = spawnSync('bash', [script, '/nonexistent'], { encoding: 'utf8' }); assert.equal(s.status, 1);
});

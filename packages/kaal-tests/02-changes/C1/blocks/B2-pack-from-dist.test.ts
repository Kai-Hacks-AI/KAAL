/*---
id: T-B2
guid: 98f0a0be-25a4-4a2e-b1c4-0d10ffdfd10d
verifies: [f2dae118-66e2-4807-af39-7298b71a92d4]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks exactly the need the block declares; whether the need is open is this Case's outcome.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const repo = join(pkg, '..', '..');

test('B2: a tarball packed from dist has its integrity and the tool revision recorded', () => {
  const record = join(pkg, '20-learnings', 'records', 'pack.json');
  assert.ok(existsSync(record), 'a pack record exists');
  const { source, integrity, tool, revision } = JSON.parse(readFileSync(record, 'utf8'));
  assert.equal(source, 'dist', 'the tarball was packed from dist');
  assert.match(String(integrity), /^sha512-/, 'integrity is recorded');
  assert.ok(tool && revision, 'the packing tool and its revision are recorded');
});

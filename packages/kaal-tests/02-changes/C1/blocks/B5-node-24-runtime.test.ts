/*---
id: T-B5
guid: 17fb98e1-eec3-47d4-9cf7-0372b064bcb5
verifies: [40c6872c-0bc9-47aa-a4f7-efd504f6653b]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks exactly the need the block declares; whether the need is open is this Case's outcome.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const repo = join(pkg, '..', '..');

test('B5: fixture runs are recorded on Node >=24 with their node --version', () => {
  const record = join(pkg, '20-learnings', 'records', 'runtime.json');
  assert.ok(existsSync(record), 'a runtime record exists');
  const { node, runs } = JSON.parse(readFileSync(record, 'utf8'));
  assert.match(String(node), /^v(\d+)\./, 'node --version is recorded');
  assert.ok(Number(String(node).slice(1).split('.')[0]) >= 24, 'the recorded runtime is Node >=24');
  assert.ok(Number(runs) > 0, 'fixture runs were recorded on it');
});

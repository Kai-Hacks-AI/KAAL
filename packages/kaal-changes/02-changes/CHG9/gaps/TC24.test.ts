/*---
id: TC24
guid: 8482f8e7-06be-464d-be27-749fddedc996
verifies: [d5b17a2b-40b0-424a-9e44-f166b3c05501]
---*/
// Change Test Case of CHG9: it verifies the delta of GAP2 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the requirement states the record; the record itself is the DO.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('TC24: the requirement of the readiness record is stated, and this Change keeps its record', () => {
  assert.ok(existsSync(join(pkg, '11-requirements', 'REQ17.md')), 'REQ17 exists');
  const text = readFileSync(join(import.meta.dirname, '..', 'change.md'), 'utf8');
  assert.match(text, /^id: CHG\d+$/m);
  assert.doesNotMatch(text, /^status:/m);
});

/*---
id: TC430
guid: 0dd4619a-92e7-4042-9ff9-9b23b6b5bb11
verifies: [06eae667-b41a-4178-b6cd-20b782d6b21b]
---*/
// Target Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './support.ts';

test('REQ1: the standard is printed and names its rules', () => {
  const r = run(['standard']);
  assert.equal(r.status, 0);
  for (const word of ['identify', 'prepare', 'verify', 'fixed name', 'positive evidence', 'planned']) assert.ok(r.stdout.toLowerCase().includes(word), word);
});

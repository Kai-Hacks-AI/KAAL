/*---
id: TC30
guid: 64a607e1-0419-4f0b-bdea-ef1ee904abbb
verifies: [24e2ef02-abd4-4cf8-aac4-7a5841f80950]
---*/
// PLANS reads a GREEN change Case as evidence and reports nothing: it does not call the gap stale (REQ2). The check P2 stands on is called
// directly on a package whose change Case is GREEN. What closing a gap means is CHANGES' to define and is not judged here.
// RED at PLAN: the check still reports a GREEN change Case as a stale gap (CHG6 amendment 1).
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { p2 } from './conformance.ts';

test('TC30: a GREEN change Case is reported as nothing', () => {
  assert.deepEqual(p2(join(import.meta.dirname, 'fixtures', 'closedgap')), []);
});

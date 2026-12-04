/*---
id: T-G4
guid: 70f761e5-5c7f-4dbf-997f-0d639a0899cb
verifies: [7a1e41ce-46ca-46ad-b224-3161e0a8883c]
---*/
// Pass criterion: A plain node:test file, .mjs and .ts, with no KAAL import is observed GREEN.
// Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, pass } from './support.ts';

test('ordinary test files work', () => {
  for (const name of ['subject.test.mjs', 'subject.test.ts']) {
    assert.equal(observe(pass, name)?.counts?.GREEN, 1);
  }
});

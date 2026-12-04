/*---
id: T-G10
guid: e64c8c2c-5d0a-4e57-be20-3fcab9604622
verifies: [01c129f7-5be1-45b7-b6d9-803129830520]
---*/
// Change Case of C3: it tests the delta itself and dies with the Change. It does not run any target Case.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { standard } from '../../../11-requirements/test-cases/conformance.ts';

test('G10 is closed: the planning reference states the public-interface rule', () => {
  assert.ok(existsSync(standard), 'the planning reference exists');
  assert.match(readFileSync(standard, 'utf8'), /public interface/i);
});

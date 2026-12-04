/*---
id: T-G8
guid: 1fd691a4-f787-4659-9953-8dedb0309d97
verifies: [9eb9585c-d96d-4709-aae6-a20f3cef245f]
---*/
// Change Case of C3: it tests the delta itself and dies with the Change. It does not run any target Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as conformance from '../../../11-requirements/test-cases/conformance.ts';

test('G8 is closed: the check p9 exists', () => {
  assert.equal(typeof (conformance as Record<string, unknown>).p9, 'function');
});

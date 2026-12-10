/*---
id: TC411
guid: bfdd106b-4a14-425b-a318-55ab6d1079fa
verifies: [df56baef-6e62-4c91-a22b-7f5c85d99429]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evalFiles } from '../../../11-requirements/eval-support.ts';

test('GAP11: the delta exists', () => {
  assert.ok(evalFiles().some((f) => JSON.parse(f.text).external === true), 'the built Skill carries an external eval definition');
});

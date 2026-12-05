/*---
id: T-B5
guid: f434eb87-854b-488a-afd5-cbbfceca809f
verifies: [19cb3691-ddb6-4e81-a837-6b3aaee6f8f7]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-plans' output. The supplier has not confirmed a Case guid yet, so the need is open (RED).
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B5: the supplier builds non-TypeScript Skill files from 13-source into the shipped output', () => {
  assertSupplierCaseGreen('kaal-packages', null, 'a declared build that carries Skill files');
});

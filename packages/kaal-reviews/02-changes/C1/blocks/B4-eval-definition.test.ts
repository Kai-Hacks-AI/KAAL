/*---
id: TC15
guid: 48e0f5f7-1d8b-4cab-b3d2-aded252392d0
verifies: [0c4cadbf-d9ab-453c-80a5-716ecbbfac6b]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-reviews' output; whether the need is open is this Case's outcome.
// A null guid means the supplier has not confirmed its Case yet, so the need is open.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B4: the supplier meets the need', () => {
  assertSupplierCaseGreen('kaal-guides', 'c94f1841-7d3c-4373-9609-0b0c6a8d4b88', 'the paired Skill evaluation');
});

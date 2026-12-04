/*---
id: TC14
guid: 978db7d2-4c5f-4689-a251-1096ca9adc55
verifies: [4914ea7f-5ecc-4ea9-bf6a-f29a3ef001b5]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-reviews' output; whether the need is open is this Case's outcome.
// A null guid means the supplier has not confirmed its Case yet, so the need is open.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B3: the supplier meets the need', () => {
  assertSupplierCaseGreen('kaal-boots', '8e7f1e64-f4cd-4466-a794-1a83a5138a52', 'installing a skill into a consumer');
});

/*---
id: TC15
guid: 48e0f5f7-1d8b-4cab-b3d2-aded252392d0
verifies: [0c4cadbf-d9ab-453c-80a5-716ecbbfac6b]
---*/
// Change-only Case of C1: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('B4: the supplier meets the need', (t) => {
  assertSupplierGreen(t, 'c94f1841-7d3c-4373-9609-0b0c6a8d4b88', 'the paired Skill evaluation');
});

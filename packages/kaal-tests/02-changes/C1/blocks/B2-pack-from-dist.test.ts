/*---
id: TC18
guid: 98f0a0be-25a4-4a2e-b1c4-0d10ffdfd10d
verifies: [f2dae118-66e2-4807-af39-7298b71a92d4]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-tests' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier packs a fixture from its dist, records the tarball integrity and the packing tool's version,
// installs the tarball and runs it offline.
test('B2: the supplier packs a fixture from dist and records its integrity and the tool revision', (t) => {
  assertSupplierCaseGreen('kaal-packages', '1b38d485-293b-4a9c-9e02-ae21ea1ba3b8', 'packing from dist', t);
});

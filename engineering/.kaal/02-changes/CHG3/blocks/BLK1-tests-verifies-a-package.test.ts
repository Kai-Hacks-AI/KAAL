/*---
id: TC5
guid: 2d7bda29-98f9-40ff-812d-5217f4563e2d
verifies: [1b264421-92bf-4883-af79-f4c9c06e600e]
---*/
// Change Case of CHG3: it dies with the Change. It reads the Observer's report and runs no supplier Case.
import { test } from 'node:test';
import { assertSupplierOutcomeGreen } from './support.ts';

// TESTS plans the need as CHG8 (#4013, REQ18); its Case TC59 is the evidence.
test('BLK1: TESTS shows that verify <package-dir> reports one outcome per Case', (t) => {
  assertSupplierOutcomeGreen('kaal-tests', '53cc4845-aad2-4087-8b09-a36cd367dc88', 'verify of a package', t);
});

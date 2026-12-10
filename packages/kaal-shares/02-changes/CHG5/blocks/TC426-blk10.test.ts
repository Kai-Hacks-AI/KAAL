/*---
id: TC426
guid: 6cd3b3dd-e894-4c59-9e14-7f2d15a85903
verifies: [21634102-df65-4a6e-b753-8881a9ef6dff]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// SHARES_CHG5_BLK10_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
// No observable supplier Case exists yet (F4); the block stays UNKNOWN until the owner supplies one.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK10: Release tag created at the source commit', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'SHARES_CHG5_BLK10_REPORT', { artifact: true });
});

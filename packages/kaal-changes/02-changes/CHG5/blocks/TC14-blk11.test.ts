/*---
id: TC14
guid: 7f742a46-c022-45e8-b930-5d3bb5438f0b
verifies: [04684475-e3bc-4701-b1e3-5f5bc4caf1e7]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// CHANGES_CHG5_BLK11_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK11: Release tag created at the source commit', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'CHANGES_CHG5_BLK11_REPORT', { artifact: true });
});

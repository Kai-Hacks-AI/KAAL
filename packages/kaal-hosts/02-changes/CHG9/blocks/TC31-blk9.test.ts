/*---
id: TC31
guid: f0346a2a-a592-4744-ad39-d538546b4dd0
verifies: [dcfad5f6-415a-47b2-ba3c-6c9c83650c1b]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// HOSTS_CHG9_BLK9_REPORT. It imports nothing from TESTS, PACKAGES or SHARES and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
// No observable supplier Case exists yet; the block stays UNKNOWN until the owner supplies one.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK9: Pack of this release is observable', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'HOSTS_CHG9_BLK9_REPORT', { artifact: true });
});

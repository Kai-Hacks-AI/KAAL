/*---
id: TC35
guid: 6092096f-dd23-4972-897b-6420da357cd8
verifies: [f0f9b5a6-a913-424f-ad66-2e3224836ab0]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// HOSTS_CHG9_BLK13_REPORT. It imports nothing from TESTS, PACKAGES or SHARES and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
// No observable supplier Case exists yet; the block stays UNKNOWN until the owner supplies one.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK13: Bind of the tarball to the tag', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'HOSTS_CHG9_BLK13_REPORT', { artifact: true });
});

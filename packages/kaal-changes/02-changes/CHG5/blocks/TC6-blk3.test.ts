/*---
id: TC6
guid: 425490af-ac2b-42c4-a7e8-ef8ba52a2109
verifies: [7077f976-f116-406e-8cf9-19356936f08d]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// CHANGES_CHG5_BLK3_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['770aa8a3-b673-4f80-8df6-0bfe1ac955e8'];

test('BLK3: The Skill is evaluated with graded observed evidence', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'CHANGES_CHG5_BLK3_REPORT', { artifact: true });
});

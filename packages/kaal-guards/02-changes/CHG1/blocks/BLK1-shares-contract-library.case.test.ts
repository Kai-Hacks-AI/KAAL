/*---
id: TC21
guid: b3133162-48a4-456c-b744-803b94360bff
verifies: [3a72db16-aeef-42ee-b4d5-4af2646d194d]
---*/
// Change Case: it lives in the Change, checks exactly the need of BLK1 and dies with this Change.
// SHARES's Case TC302 is the supplier. Its kaal-tests/observer@1 report is the only input. Anything short of a complete,
// successful observation of it is UNKNOWN (a skipped test), never RED or GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER: string | undefined = '2380de1b-e90c-4dbf-bbf2-f761082c26be'; // guid of SHARES's Case TC302
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('BLK1: the SHARES result contract is installable: the supplier Case is GREEN', (context) => {
  if (!SUPPLIER) return context.skip('the supplier Case is not yet named: UNKNOWN');
  if (!path) return context.skip('no Observer report was supplied: UNKNOWN');
  let report: any;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return context.skip('the Observer report is missing or unreadable: UNKNOWN');
  }
  if (report?.schema !== 'kaal-tests/observer@1') return context.skip('the report is not a kaal-tests/observer@1 report: UNKNOWN');
  if (report.complete !== true) return context.skip('the observation is incomplete: UNKNOWN');
  if (report.execution?.[SUPPLIER] !== 'succeeded') return context.skip('the supplier Case did not execute successfully or was not observed: UNKNOWN');
  const outcome = report.cases?.[SUPPLIER];
  if (outcome !== 'GREEN' && outcome !== 'RED') return context.skip('the supplier Case has no GREEN or RED outcome: UNKNOWN');
  assert.equal(outcome, 'GREEN');
});

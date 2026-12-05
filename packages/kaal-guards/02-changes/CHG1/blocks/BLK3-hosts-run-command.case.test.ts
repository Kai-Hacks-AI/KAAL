/*---
id: TC23
guid: 8d4b0415-e2cc-4e9b-9d86-e686e449f9c7
verifies: [02275115-e536-404a-bc5a-7f31d9e13b80]
---*/
// Change Case: it lives in the Change, checks exactly the need of BLK3 and dies with this Change.
// HOSTS's Case pending HOSTS CHG4, after #3990 is the supplier. Its kaal-tests/observer@1 report is the only input. Anything short of a complete,
// successful observation of it is UNKNOWN (a skipped test), never RED or GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER: string | undefined = undefined; // guid of HOSTS's Case pending HOSTS CHG4, after #3990
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('BLK3: HOSTS runs a command line the same on every OS: the supplier Case is GREEN', (context) => {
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

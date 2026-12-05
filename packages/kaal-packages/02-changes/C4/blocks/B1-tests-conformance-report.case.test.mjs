/*---
id: TC18
guid: d5352bda-99cc-493f-8d02-44e9863553b8
verifies: [6e88efa7-08ad-4981-8cfc-67e654e4af30]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';


const SUPPLIER = 'f17b2300-d84b-4e31-8571-d8d4a66bf356';
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

// The TESTS Observer report of the supplier Case is the only input. Anything short of a complete, successful
// observation of the supplier Case is UNKNOWN (a skipped test), never RED and never GREEN. RED is only a complete,
// successful observation that the supplier Case failed.
test('TC18 verifies C4-B1: the TESTS Observer report shows the supplier Case GREEN', context => {
  if (!path) return context.skip('no Observer report was supplied: UNKNOWN');
  let report;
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

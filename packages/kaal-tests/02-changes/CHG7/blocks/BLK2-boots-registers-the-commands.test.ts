/*---
id: TC58
guid: 53c9580e-67be-475b-8513-5e2421202074
verifies: [2d6129a4-0707-471c-a914-e359850c4169]
---*/
// Change Case: it lives in the Change, checks exactly the need of BLK2 and dies with this Change.
// BOOTS's registry Case is the supplier. Its guid is not yet named, so the block is UNKNOWN until BOOTS names it.
// Its kaal-tests/observer@1 report is the only input. Anything short of a complete, successful observation of every supplier Case is UNKNOWN (a skipped test), never RED or GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIERS: string[] = [];
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('BLK2: the BOOTS registry lists the kaal-tests commands', (context) => {
  if (SUPPLIERS.length === 0) return context.skip('the supplier Case is not yet named: UNKNOWN');
  if (!path) return context.skip('no Observer report was supplied: UNKNOWN');
  let report: any;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return context.skip('the Observer report is missing or unreadable: UNKNOWN');
  }
  if (report?.schema !== 'kaal-tests/observer@1') return context.skip('the report is not a kaal-tests/observer@1 report: UNKNOWN');
  if (report.complete !== true) return context.skip('the observation is incomplete: UNKNOWN');
  for (const guid of SUPPLIERS) {
    if (report.execution?.[guid] !== 'succeeded') return context.skip('a supplier Case did not execute successfully or was not observed: UNKNOWN');
    const outcome = report.cases?.[guid];
    if (outcome !== 'GREEN' && outcome !== 'RED') return context.skip('a supplier Case has no GREEN or RED outcome: UNKNOWN');
  }
  for (const guid of SUPPLIERS) assert.equal(report.cases[guid], 'GREEN', 'every supplier Case is GREEN');
});

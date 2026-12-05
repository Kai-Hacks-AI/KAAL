/*---
id: TC26
guid: 2132cebd-331e-4f50-8c85-b708c1058de5
verifies: [b3439a6c-4d8f-47d0-aa93-606caf281360]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// The SHARES Cases for the exit codes and the result envelope are observed by the consumer. Their kaal-tests/observer@1
// report is the only input. Anything short of a complete, successful observation of both is UNKNOWN (a skipped test).
const SUPPLIERS = ['d1bc0005-e98c-4c74-9c0c-e89f28c4cc50', '2380de1b-e90c-4dbf-bbf2-f761082c26be'];
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('TC26 verifies CHG8/BLK1: the Observer report shows the SHARES exit codes and result envelope GREEN', context => {
  if (!path) return context.skip('no Observer report was supplied: UNKNOWN');
  let report;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return context.skip('the Observer report is missing or unreadable: UNKNOWN');
  }
  if (report?.schema !== 'kaal-tests/observer@1') return context.skip('the report is not a kaal-tests/observer@1 report: UNKNOWN');
  if (report.complete !== true) return context.skip('the observation is incomplete: UNKNOWN');
  const outcomes = SUPPLIERS.map(guid => (report.execution?.[guid] === 'succeeded' ? report.cases?.[guid] : undefined));
  if (outcomes.some(outcome => outcome !== 'GREEN' && outcome !== 'RED')) return context.skip('a supplier Case was not observed with a GREEN or RED outcome: UNKNOWN');
  assert.deepEqual(outcomes, ['GREEN', 'GREEN']);
});

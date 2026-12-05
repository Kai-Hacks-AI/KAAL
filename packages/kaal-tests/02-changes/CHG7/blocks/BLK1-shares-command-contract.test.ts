/*---
id: TC57
guid: 3de6219c-26df-4941-a5c0-fd50be524c4e
verifies: [d970bd4c-1176-4408-8f46-13e38b1defbc]
---*/
// Change Case: it lives in the Change, checks exactly the need of BLK1 and dies with this Change.
// SHARES's Cases TC301 and TC302 (the command contract) and TC308 (help) are the supplier.
// Its kaal-tests/observer@1 report is the only input. Anything short of a complete, successful observation of every supplier Case is UNKNOWN (a skipped test), never RED or GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIERS: string[] = [
  'd1bc0005-e98c-4c74-9c0c-e89f28c4cc50', // SHARES TC301
  '2380de1b-e90c-4dbf-bbf2-f761082c26be', // SHARES TC302
  '1ee08847-558a-4328-ad90-83e79bc1dc1e', // SHARES TC308, help
];
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('BLK1: the SHARES command contract and help are GREEN', (context) => {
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

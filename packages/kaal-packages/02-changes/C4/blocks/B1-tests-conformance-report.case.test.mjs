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

// The TESTS Observer report of the supplier Case is the only input. Without it the Case is UNKNOWN, never GREEN.
test('TC18 verifies C4-B1: the TESTS Observer report shows the supplier Case GREEN, succeeded and complete', { skip: !path && 'no Observer report was supplied: UNKNOWN' }, () => {
  const report = JSON.parse(readFileSync(path, 'utf8'));
  assert.equal(report.schema, 'kaal-tests/observer@1');
  assert.equal(report.cases?.[SUPPLIER], 'GREEN');
  assert.equal(report.execution?.[SUPPLIER], 'succeeded');
  assert.equal(report.complete, true);
});

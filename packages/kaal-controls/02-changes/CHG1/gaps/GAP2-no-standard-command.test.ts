/*---
id: TC6
guid: d2225853-9d38-443f-ad04-e805049a0b49
verifies: [3c3d32c0-7cc6-4a7c-b492-2289933dca17]
---*/
// Change Test Case of CHG1: it tests the delta and dies with the Change. It executes no Test Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`)
// for the target Test Case TC2. GREEN (succeeded, complete report) closes the gap, an established RED keeps it open whatever else is incomplete, and an absent report or a TC2 missing from it is UNKNOWN (skipped), never closed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const TARGET_CASE = '72d3b12c-5281-4647-85c6-e6150a815e69';
const file = process.env.KAAL_OBSERVER_REPORT;
const report = file ? (JSON.parse(readFileSync(file, 'utf8')) as { complete?: boolean; cases?: Record<string, string>; execution?: Record<string, string> }) : undefined;
const seen = report?.cases?.[TARGET_CASE];
const executed = report?.execution?.[TARGET_CASE] === 'succeeded';
// An established RED (RED and executed) is kept even when unrelated evidence in the report is incomplete; GREEN counts only with a successful execution in a complete report.
const unknown = !report || !executed || (seen === 'RED' ? false : !(seen === 'GREEN' && report.complete === true));

test('GAP2: the target Case TC2 is GREEN', { skip: unknown ? 'UNKNOWN: no executed Case in an Observer report with TC2 (KAAL_OBSERVER_REPORT)' : false }, () => {
  assert.equal(seen, 'GREEN', 'TC2 is not GREEN');
  assert.equal(report?.execution?.[TARGET_CASE], 'succeeded');
});

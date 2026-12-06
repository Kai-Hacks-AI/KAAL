/*---
id: TC2
guid: d25d1315-d369-44a4-8dac-42df0b2d82c9
verifies: [f7a4e217-ff2e-440c-b58e-6a1f17778581]
---*/
// Change Case of CHG1: it tests the delta and dies with the Change. It executes no Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`)
// for the target Case TC1. GREEN closes the gap, RED keeps it open, and an absent report or a TC1 missing from it is UNKNOWN (skipped), never closed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const TARGET_CASE = '31553b11-eabf-4f86-8609-a9e46c24311e';
const file = process.env.KAAL_OBSERVER_REPORT;
const report = file ? (JSON.parse(readFileSync(file, 'utf8')) as { complete?: boolean; cases?: Record<string, string>; execution?: Record<string, string> }) : undefined;
const seen = report?.cases?.[TARGET_CASE];
const unknown = !report || report.complete !== true || (seen !== 'GREEN' && seen !== 'RED');

test('GAP1: the composition check exists and holds (target Case TC1 is GREEN)', { skip: unknown ? 'UNKNOWN: no complete Observer report with TC1 (KAAL_OBSERVER_REPORT)' : false }, () => {
  assert.equal(seen, 'GREEN', 'TC1 is not GREEN');
  assert.equal(report?.execution?.[TARGET_CASE], 'succeeded');
});

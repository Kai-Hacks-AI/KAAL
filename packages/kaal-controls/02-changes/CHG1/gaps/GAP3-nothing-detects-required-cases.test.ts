/*---
id: TC7
guid: a4c51b10-32e0-4f40-be0b-39f87fecb086
verifies: [b09e5651-6d6f-4d8e-9feb-b64c3c203d97]
---*/
// Change Case of CHG1: it tests the delta and dies with the Change. It executes no Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`)
// for the target Case TC3. GREEN closes the gap, RED keeps it open, and an absent report or a TC3 missing from it is UNKNOWN (skipped), never closed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const TARGET_CASE = 'fab9bcfe-25b0-45fe-957b-55ca2d80db89';
const file = process.env.KAAL_OBSERVER_REPORT;
const report = file ? (JSON.parse(readFileSync(file, 'utf8')) as { complete?: boolean; cases?: Record<string, string>; execution?: Record<string, string> }) : undefined;
const seen = report?.cases?.[TARGET_CASE];
const unknown = !report || report.complete !== true || (seen !== 'GREEN' && seen !== 'RED');

test('GAP3: the target Case TC3 is GREEN', { skip: unknown ? 'UNKNOWN: no complete Observer report with TC3 (KAAL_OBSERVER_REPORT)' : false }, () => {
  assert.equal(seen, 'GREEN', 'TC3 is not GREEN');
  assert.equal(report?.execution?.[TARGET_CASE], 'succeeded');
});

/*---
id: T-G1
guid: 428cc742-c783-497a-b8d5-b94d3241ac52
verifies: [a0c0f4af-637b-42a0-bc27-deb2019160a4]
---*/
// Change Case of C1: it tests the delta and dies with the Change. It executes no Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`). Without a report the Case is skipped, which is UNKNOWN, never closed.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { observerReport, openGap, targetCaseGuids } from './gap-evidence.ts';

const report = observerReport();

test('G1: the gap is closed', { skip: report ? false : 'UNKNOWN: no Observer report (KAAL_OBSERVER_REPORT)' }, () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G1-no-container-standard.md'), report!), []);
});

// The evidence reads a report and nothing else: fixture reports built from the Cases of this package.
test('G1: a report with every target Case GREEN closes the gap, and anything else keeps it open', () => {
  const gap = join(import.meta.dirname, 'G1-no-container-standard.md');
  const guids = targetCaseGuids();
  const green = Object.fromEntries(guids.map((g) => [g, 'GREEN']));
  assert.deepEqual(openGap(gap, { cases: green, complete: true }), [], 'all GREEN and complete');
  assert.notDeepEqual(openGap(gap, { cases: Object.fromEntries(guids.map((g) => [g, 'RED'])), complete: true }), [], 'RED target Cases keep the gap open');
  assert.notDeepEqual(openGap(gap, { cases: Object.fromEntries(guids.map((g) => [g, 'UNKNOWN'])), complete: true }), [], 'UNKNOWN target Cases keep the gap open');
  assert.notDeepEqual(openGap(gap, { cases: {}, complete: true }), [], 'a missing target Case keeps the gap open');
  assert.notDeepEqual(openGap(gap, { cases: green, complete: false }), [], 'an incomplete report keeps the gap open');
});

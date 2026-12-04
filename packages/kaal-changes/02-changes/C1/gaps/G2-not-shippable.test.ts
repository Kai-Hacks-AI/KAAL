/*---
id: T-G2
guid: 857d4115-86f7-4798-b695-bb98efea6b7a
verifies: [635b40e1-2aec-48f0-bea4-dd9c193d64fd]
---*/
// Change Case of C1: it tests the delta and dies with the Change. It executes no Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`). GREEN closes the gap, RED keeps it open, and an absent, incomplete or UNKNOWN report is skipped (UNKNOWN), never closed.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome, observerReport } from './gap-evidence.ts';

const { outcome, reasons } = gapOutcome(join(import.meta.dirname, 'G2-not-shippable.md'), observerReport());

test('G2: the gap is closed', { skip: outcome === 'UNKNOWN' ? `UNKNOWN: ${reasons.join('; ')}` : false }, () => {
  assert.equal(outcome, 'GREEN', reasons.join('; '));
});

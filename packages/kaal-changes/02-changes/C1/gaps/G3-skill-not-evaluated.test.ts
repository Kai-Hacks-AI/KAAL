/*---
id: T-G3
guid: 770aa8a3-b673-4f80-8df6-0bfe1ac955e8
verifies: [ad015fdf-2be2-4b16-ab5f-7c46ef964e02]
---*/
// Change Case of C1: it tests the delta and dies with the Change. It executes no Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`). GREEN closes the gap, RED keeps it open, and an absent, incomplete or UNKNOWN report is skipped (UNKNOWN), never closed.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome, observerReport } from './gap-evidence.ts';

const { outcome, reasons } = gapOutcome(join(import.meta.dirname, 'G3-skill-not-evaluated.md'), observerReport());

test('G3: the gap is closed', { skip: outcome === 'UNKNOWN' ? `UNKNOWN: ${reasons.join('; ')}` : false }, () => {
  assert.equal(outcome, 'GREEN', reasons.join('; '));
});

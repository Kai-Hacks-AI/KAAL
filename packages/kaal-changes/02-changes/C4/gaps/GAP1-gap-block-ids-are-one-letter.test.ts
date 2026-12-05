/*---
id: T-GAP1
guid: 92859cc8-3f11-4118-8721-76ac14b17bfc
verifies: [67f258bc-85c6-4ddd-8dc7-16cedc70f105]
---*/
// Change Case of C4: it tests the delta and dies with the Change. It executes no Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`). GREEN closes the gap, RED keeps it open, and an absent, incomplete or UNKNOWN report is skipped (UNKNOWN), never closed.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome, observerReport } from './gap-evidence.ts';

const { outcome, reasons } = gapOutcome(join(import.meta.dirname, 'GAP1-gap-block-ids-are-one-letter.md'), observerReport());

test('GAP1: the gap is closed', { skip: outcome === 'UNKNOWN' ? `UNKNOWN: ${reasons.join('; ')}` : false }, () => {
  assert.equal(outcome, 'GREEN', reasons.join('; '));
});

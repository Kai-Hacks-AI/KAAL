/*---
id: TC8
guid: 2359132f-8abf-4218-b54c-83a2d5810f0b
verifies: [22193eb3-6d43-42d5-a0f8-c5a63868e1ae]
---*/
// Change Case of C1: it verifies the gap and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) for the target Cases of the gap's targets. RED while one is RED in a complete report.
// UNKNOWN (skipped, never failed or passed by default) while there is no report, it is incomplete, a target has no Case or a Case is not observed GREEN.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome } from './gap-evidence.ts';

test('G1: the gap is closed', (t) => {
  const e = gapOutcome(join(import.meta.dirname, 'G1-no-review-definition-or-report.md'));
  if (e.outcome === 'UNKNOWN') return t.skip(`UNKNOWN: ${e.reasons.join('; ')}`);
  assert.equal(e.outcome, 'GREEN', 'every target Case of the gap is GREEN');
});

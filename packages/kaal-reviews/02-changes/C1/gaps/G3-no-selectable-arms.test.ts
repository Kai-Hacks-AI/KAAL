/*---
id: TC10
guid: cbfbdb84-77dc-4425-b886-dcb3fe1fa855
verifies: [9a6ebba1-0066-44da-8f32-c6b40ecc61ca]
---*/
// Change Case of C1: it verifies the gap and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) for the target Cases of the gap's targets. RED while one is RED in a complete report.
// UNKNOWN (skipped, never failed or passed by default) while there is no report, it is incomplete, a target has no Case or a Case is not observed GREEN.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome } from './gap-evidence.ts';

test('G3: the gap is closed', (t) => {
  const e = gapOutcome(join(import.meta.dirname, 'G3-no-selectable-arms.md'));
  if (e.outcome === 'UNKNOWN') return t.skip(`UNKNOWN: ${e.reasons.join('; ')}`);
  assert.equal(e.outcome, 'GREEN', 'every target Case of the gap is GREEN');
});

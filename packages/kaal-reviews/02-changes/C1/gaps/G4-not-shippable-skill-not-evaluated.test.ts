/*---
id: TC11
guid: 064d53d2-01ba-459d-921b-6a4c4f48447b
verifies: [741ed732-4b85-43fe-a443-e87bfc875227]
---*/
// Change Case of C1: it verifies the gap and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) for the target Cases of the gap's targets. RED while one is RED in a complete report.
// UNKNOWN (skipped, never failed or passed by default) while there is no report, it is incomplete, a target has no Case or a Case is not observed GREEN.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome } from './gap-evidence.ts';

test('G4: the gap is closed', (t) => {
  const e = gapOutcome(join(import.meta.dirname, 'G4-not-shippable-skill-not-evaluated.md'));
  if (e.outcome === 'UNKNOWN') return t.skip(`UNKNOWN: ${e.reasons.join('; ')}`);
  assert.equal(e.outcome, 'GREEN', 'every target Case of the gap is GREEN');
});

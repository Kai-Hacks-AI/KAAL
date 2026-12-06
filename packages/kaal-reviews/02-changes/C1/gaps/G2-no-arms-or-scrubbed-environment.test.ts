/*---
id: TC9
guid: 072c1049-5c66-4473-b678-25d19bc7ff4d
verifies: [a445ccbb-f04a-472c-bbcd-2af7bf0d1af0]
---*/
// Change Case of C1: it verifies the gap and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) for the target Cases of the gap's targets. RED while one is RED in a complete report.
// UNKNOWN (skipped, never failed or passed by default) while there is no report, it is incomplete, a target has no Case or a Case is not observed GREEN.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome } from './gap-evidence.ts';

test('G2: the gap is closed', (t) => {
  const e = gapOutcome(join(import.meta.dirname, 'G2-no-arms-or-scrubbed-environment.md'));
  if (e.outcome === 'UNKNOWN') return t.skip(`UNKNOWN: ${e.reasons.join('; ')}`);
  assert.equal(e.outcome, 'GREEN', 'every target Case of the gap is GREEN');
});

/*---
id: TC21
guid: 13d76640-9493-4789-8bef-618ba2c6b0ca
verifies: [bc441434-5852-4677-804e-cf72aae517d4]
---*/
// Change Case of CHG2: it verifies the gap and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) for the target Cases of the gap's targets. RED while one is RED in a complete report.
// UNKNOWN (skipped, never failed or passed by default) while there is no report, it is incomplete, a target has no Case or a Case is not observed GREEN.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome } from './gap-evidence.ts';

test('GAP1: the gap is closed', (t) => {
  const e = gapOutcome(join(import.meta.dirname, 'GAP1-a-review-and-its-findings.md'));
  if (e.outcome === 'UNKNOWN') return t.skip(`UNKNOWN: ${e.reasons.join('; ')}`);
  assert.equal(e.outcome, 'GREEN', 'every target Case of the gap is GREEN');
});

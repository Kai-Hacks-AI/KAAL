/*---
id: T-G1
guid: 428cc742-c783-497a-b8d5-b94d3241ac52
verifies: [a0c0f4af-637b-42a0-bc27-deb2019160a4]
---*/
// Change Case of C1: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { gapOutcome, observerReport, targetCaseGuids } from './gap-evidence.ts';

const gap = join(import.meta.dirname, 'G1-no-container-standard.md');
const { outcome, reasons } = gapOutcome(gap, observerReport());

test('G1: the gap is closed', { skip: outcome === 'UNKNOWN' ? `UNKNOWN: ${reasons.join('; ')}` : false }, () => {
  assert.equal(outcome, 'GREEN', reasons.join('; '));
});

// A gap reads the target Cases' outcomes from the Observer's report; no Case is run here. Fixture reports built from this package's own Cases:
test('G1: the report gives GREEN, RED or UNKNOWN for the gap, and nothing is defaulted', () => {
  const guids = targetCaseGuids();
  const all = (o: string) => Object.fromEntries(guids.map((g) => [g, o]));
  const exec = Object.fromEntries(guids.map((g) => [g, 'succeeded']));
  assert.equal(gapOutcome(gap, { cases: all('GREEN'), execution: exec, complete: true }).outcome, 'GREEN');
  assert.equal(gapOutcome(gap, { cases: all('RED'), execution: exec, complete: true }).outcome, 'RED');
  for (const unknown of [undefined, { cases: all('GREEN'), execution: exec, complete: false }, { cases: all('UNKNOWN'), execution: exec, complete: true }, { cases: {}, complete: true }]) {
    assert.equal(gapOutcome(gap, unknown).outcome, 'UNKNOWN', 'no report, an incomplete report, UNKNOWN or missing Cases are UNKNOWN');
  }
});

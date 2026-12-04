/*---
id: T-G1
guid: 428cc742-c783-497a-b8d5-b94d3241ac52
verifies: [a0c0f4af-637b-42a0-bc27-deb2019160a4]
---*/
// Change Case of C1: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import * as evidence from './gap-evidence.ts';
import { openGap } from './gap-evidence.ts';

test('G1: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G1-no-container-standard.md')), []);
});

// A gap reads the target Cases' outcomes from the Observer's report; no Case is run here. Fixture reports built from this package's own Cases:
test('G1: the report gives GREEN, RED or UNKNOWN for the gap, and nothing is defaulted', () => {
  const gapOutcome = (evidence as unknown as { gapOutcome?: (gapFile: string, report: object | undefined) => { outcome: string } }).gapOutcome;
  assert.equal(typeof gapOutcome, 'function', 'gap-evidence.ts exports gapOutcome');
  const gap = join(import.meta.dirname, 'G1-no-container-standard.md');
  const guids = (evidence as unknown as { targetCaseGuids?: () => string[] }).targetCaseGuids?.() ?? [];
  const all = (outcome: string) => Object.fromEntries(guids.map((g) => [g, outcome]));
  const exec = Object.fromEntries(guids.map((g) => [g, 'succeeded']));
  assert.equal(gapOutcome!(gap, { cases: all('GREEN'), execution: exec, complete: true }).outcome, 'GREEN');
  assert.equal(gapOutcome!(gap, { cases: all('RED'), execution: exec, complete: true }).outcome, 'RED');
  for (const unknown of [undefined, { cases: all('GREEN'), execution: exec, complete: false }, { cases: all('UNKNOWN'), execution: exec, complete: true }, { cases: {}, complete: true }]) {
    assert.equal(gapOutcome!(gap, unknown).outcome, 'UNKNOWN', 'no report, an incomplete report, UNKNOWN or missing Cases are UNKNOWN');
  }
});

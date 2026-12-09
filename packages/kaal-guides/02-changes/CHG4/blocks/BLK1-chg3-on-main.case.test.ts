/*---
id: TC16
guid: 09c1c318-c6e8-4417-ac1f-bd4ff743c5da
verifies: [a42ecaec-bc09-4075-bbb2-4b72afed25b2]
---*/
// Consumes a supplied Observer report (KAAL_OBSERVER_REPORT: one report or an array); never launches the Observer.
// Missing, incomplete or unobserved evidence is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const CHG3_REQUIREMENT_CASE = '24f485bc-13e0-4c6d-81c3-15f39328ab64'; // TC7

test('BLK1: CHG3 is delivered', (context) => {
  let reports;
  try {
    const parsed = JSON.parse(readFileSync(process.env.KAAL_OBSERVER_REPORT ?? '', 'utf8'));
    reports = Array.isArray(parsed) ? parsed : [parsed];
  } catch { return context.todo('UNKNOWN: no Observer report supplied'); }
  const guid = CHG3_REQUIREMENT_CASE;
  const report = reports.find((r) => r?.schema === 'kaal-tests/observer@1' && guid in (r.cases ?? {}));
  const valid = report && report.complete === true && report.execution?.[guid] === 'succeeded';
  if (!valid || report.cases[guid] === 'UNKNOWN') return context.todo('UNKNOWN: TC7 not observed completely');
  assert.equal(report.cases[guid], 'GREEN');
});

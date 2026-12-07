/*---
id: TC23
guid: c2d840f4-22bf-4821-ab41-143388ce9ec6
verifies: [f0545d73-d2b6-491b-be9d-4eb961a23c24]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// Consumes a supplied Observer report for the CHG4 command Case (TC12, 0871dcf2-05a9-4041-b5d8-6b64432f4d41).
// It never launches the Observer; a missing or incomplete report is UNKNOWN, never green.
const TC12 = '0871dcf2-05a9-4041-b5d8-6b64432f4d41';

test('BLK1: CHG4 is on main (the command Case is GREEN in a supplied Observer report)', (context) => {
  const file = process.env.KAAL_OBSERVER_REPORT;
  if (!file) return context.todo('UNKNOWN: no Observer report supplied');
  const parsed = JSON.parse(readFileSync(file, 'utf8'));
  const reports = Array.isArray(parsed) ? parsed : [parsed];
  const states = reports.map((r) => r?.cases?.[TC12]).filter(Boolean);
  if (states.includes('RED')) assert.fail('TC12 is RED');
  if (!states.includes('GREEN')) return context.todo('UNKNOWN: the report holds no verdict for TC12');
});

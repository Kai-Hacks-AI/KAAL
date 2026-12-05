/*---
id: TC2
guid: 5cf2e52b-716d-435d-b11e-eb2ecfb3cc7f
verifies: [77bb9b87-5190-409b-af12-23150ec9db40]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It reads the evidence an Observer reported for the supplier's own Case (KAAL_OBSERVER_REPORT, a results file
// { "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" } }); it runs no other Case. No report, no supplier
// Case guid, or no outcome for it is UNKNOWN and fails: missing evidence never passes.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const supplierCase: string | null = null; // kaal-boots: the guid of its Case, not confirmed yet

test('TC2: a package is installed into .kaal and its Skill placed at the agent location (supplier kaal-boots)', () => {
  assert.ok(supplierCase, 'kaal-boots has not confirmed the guid of its Case');
  const file = process.env.KAAL_OBSERVER_REPORT;
  assert.ok(file && existsSync(file), 'an Observer report is provided');
  const report = JSON.parse(readFileSync(file, 'utf8')) as { cases?: Record<string, string> };
  assert.equal(report.cases?.[supplierCase], 'GREEN', 'the Observer reported the supplier Case GREEN');
});

/*---
id: TC1
guid: f434eb87-854b-488a-afd5-cbbfceca809f
verifies: [19cb3691-ddb6-4e81-a837-6b3aaee6f8f7]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It reads the evidence an Observer reported for the supplier's own Case (KAAL_OBSERVER_REPORT, a results file
// { "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" } }); it runs no other Case. No report, no supplier
// Case guid, or no outcome for it is UNKNOWN and fails: missing evidence never passes.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const supplierCase: string | null = null; // kaal-packages: the guid of its Case, not confirmed yet

test('TC1: a declared build carries Skill files into the shipped result (supplier kaal-packages)', () => {
  assert.ok(supplierCase, 'kaal-packages has not confirmed the guid of its Case');
  const file = process.env.KAAL_OBSERVER_REPORT;
  assert.ok(file && existsSync(file), 'an Observer report is provided');
  const report = JSON.parse(readFileSync(file, 'utf8')) as { cases?: Record<string, string> };
  assert.equal(report.cases?.[supplierCase], 'GREEN', 'the Observer reported the supplier Case GREEN');
});

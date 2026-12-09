/*---
id: SC3
guid: 5e9d2c14-3b7a-4f68-b0c3-8a1e6d4f9b03
verifies: [d5406ef9-1b57-4d30-8b10-2f63c85fa737]
---*/
// Self-check Case: inconclusive evidence is never a conclusive outcome.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createResult } from '../../libs/index.ts';

test('evidence declared invalid or incomplete, or an unrecognised outcome, is UNKNOWN', () => {
  const base = { tool: 't', kind: 'deterministic', execution: 'COMPLETED' } as const;
  assert.equal(createResult({ ...base, outcome: 'PASS', evidence: { valid: false } }).outcome, 'UNKNOWN');
  assert.equal(createResult({ ...base, outcome: 'FAIL', evidence: { complete: false } }).outcome, 'UNKNOWN');
  assert.equal(createResult({ ...base, outcome: 'GREEN' }).outcome, 'UNKNOWN');
  assert.equal(createResult({ ...base, outcome: 'PASS' }).outcome, 'PASS');
});

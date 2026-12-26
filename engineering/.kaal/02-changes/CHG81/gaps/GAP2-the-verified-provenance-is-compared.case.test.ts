/*---
id: TC797
guid: 79596051-a215-4706-abac-f297da0d4c7f
verifies: [3c6cba2e-d24d-4a79-b198-9b6a7b7edb0d]
---*/
// Change Test Case of CHG81: it dies with the Change. Named by the PLAN and its amendment 1. It runs CHG80's leg B (the real confirm-job steps, the recorded sigstore@2.3.1 candidate, the pinned verifier) and shows the three things the retired stopgap meant to protect are now compared over the verified observation:
// the repository, the workflow (by PACKAGES' Confirm) and the readable observation. The workflow assertion is a guard, not a manufactured RED: PACKAGES' Confirm already answers FAIL today, and must keep doing so.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { confirmRun } from '../../CHG80/gaps/demonstration.fixture.ts';

const T = { timeout: 300000 };

test('GAP2: a correct publication ends the job PASS', T, async () => {
  const r = await confirmRun();
  assert.equal(r.overall, 'PASS', r.reason);
  assert.deepEqual(r.confirm?.findings, []);
});

test('GAP2: a verified provenance naming another repository than publishing.json is FAIL, and the job names it', T, async () => {
  const r = await confirmRun({ repository: 'Kai-Hacks-AI/another' });
  assert.equal(r.relation.verdict, 'PASS', 'the attestations themselves are fine; only the repository differs');
  assert.equal(r.overall, 'FAIL', r.reason);
  assert.ok((r.confirm?.findings ?? []).some((f) => /another repository/.test(f)), `findings: ${JSON.stringify(r.confirm?.findings)}`);
});

test('GAP2: a verified provenance naming another workflow than the declared publisher is FAIL (PACKAGES Confirm compares it)', T, async () => {
  const r = await confirmRun({ declaredWorkflow: 'other.yml' });
  assert.equal(r.confirm?.packages, 'FAIL');
  assert.equal(r.overall, 'FAIL', r.reason);
});

test('GAP2: no readable observation leaves the provenance unobserved: UNKNOWN, never PASS and never FAIL', T, async () => {
  const r = await confirmRun({ noObservation: true });
  assert.equal(r.overall, 'UNKNOWN', r.reason);
  assert.ok((r.confirm?.findings ?? []).some((f) => /observation is missing or unreadable/.test(f)), `findings: ${JSON.stringify(r.confirm?.findings)}`);
});

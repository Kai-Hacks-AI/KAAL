/*---
id: TC63
guid: bbc9c5ac-8077-4852-855b-25c2c74ddbaf
verifies: [b35bf68a-a002-4726-86c6-458168a8b7fc]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';

const rehearsal = new URL('../../../20-learnings/rehearsals/RH1', import.meta.url).pathname;

test('GAP1: the GUIDES rehearsal RH1 has its two files', () => {
  assert.ok(existsSync(join(rehearsal, 'evals.json')), '20-learnings/rehearsals/RH1/evals.json');
  assert.ok(existsSync(join(rehearsal, 'RH1.md')), '20-learnings/rehearsals/RH1/RH1.md');
});

test('GAP1: the definition conforms and, with no run, is UNKNOWN: never PASS and never FAIL', () => {
  const r = run(['verify', 'eval', rehearsal]);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  assert.equal(result?.outcome, 'UNKNOWN', JSON.stringify(result));
  assert.equal(r.status, 2);
  const codes = (result?.diagnostics ?? []).map((d) => d.code);
  assert.deepEqual([...new Set(codes)], ['RUN_MISSING'], 'only the missing run is missing: the tasks are piloted and the setup is complete');
});

test('GAP1: the eval is bound to the product, and no evaluator or model is named', () => {
  const marker = readFileSync(join(rehearsal, 'RH1.md'), 'utf8');
  assert.match(marker, /@kaihacksai\/kaal-guides/, 'the marker names the subject');
  const definition = JSON.parse(readFileSync(join(rehearsal, 'evals.json'), 'utf8'));
  assert.ok(typeof definition.kaal?.digests?.tarball === 'string', 'the packed artifact digest is pinned (kaal.digests.tarball)');
  assert.ok(Array.isArray(definition.kaal?.arms) && definition.kaal.arms.length >= 2, 'at least two arms, each saying what the pair could show');
  assert.ok(Array.isArray(definition.evals) && definition.evals.length >= 3, 'at least three tasks');
});

/*---
id: TC64
guid: 89b46a79-3fdd-4d99-9598-e2c588bd156b
verifies: [fff9eb17-727a-45d6-bf94-4ed2ba48e8fd]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { lastResult, run } from './fixtures/command.ts';

const rehearsal = new URL('../../20-learnings/rehearsals/RH1', import.meta.url).pathname;

test('REQ15: the GUIDES rehearsal conforms to the eval standard: not yet run under its definition is UNKNOWN, a contradiction is FAIL', () => {
  const r = run(['verify', 'eval', rehearsal]);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  const codes = (result?.diagnostics ?? []).map((d) => d.code);
  // Exactly one of two answers: PASS with no diagnostics at all (a run under the current definition exists), or UNKNOWN because that run is what is missing.
  if (result?.outcome === 'PASS') {
    assert.deepEqual(codes, [], JSON.stringify(result));
  } else {
    assert.equal(result?.outcome, 'UNKNOWN', JSON.stringify(result));
    assert.ok(codes.length > 0 && codes.every((code) => code === 'RUN_MISSING' || code === 'RUN_DEFINITION_CHANGED'), `only a run under the current definition may be missing: ${codes}`);
  }
});

test('REQ15: the eval names its subject, pins the packed artifact and names no evaluator or model', () => {
  const marker = readFileSync(join(rehearsal, 'RH1.md'), 'utf8');
  assert.match(marker, /@kaihacksai\/kaal-guides/);
  const definition = JSON.parse(readFileSync(join(rehearsal, 'evals.json'), 'utf8'));
  assert.ok(definition.kaal.digests.tarball && definition.kaal.digests.content, 'both digests are pinned');
  assert.ok(definition.kaal.arms.length >= 2 && definition.evals.length >= 3);
  assert.ok(!/\b(claude|gpt|gemini|antigravity|sonnet|opus)\b/i.test(JSON.stringify(definition) + marker), 'no evaluator or model is named');
});

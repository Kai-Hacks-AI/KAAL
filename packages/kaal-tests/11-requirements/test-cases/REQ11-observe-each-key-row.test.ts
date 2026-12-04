/*---
id: TC38
guid: c4ccec92-3482-4630-bf8e-9357ad554deb
verifies: [6e70e1f1-c976-47fd-b8c1-a495fa88ab43, 021fee6a-8a49-4e20-b16d-6b4efbb8b71a]
---*/
// Pass criterion: a matching row is GREEN, a differing row RED, a missing row UNKNOWN.
// Target Case: it lives in the enduring solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evalObserve, run } from './eval-support.ts';

test('each key row is observed as GREEN, RED or UNKNOWN', () => {
  const out = evalObserve(run, { files: [
    { file: 'tests/t1-pass.test.mjs', outcome: 'GREEN', runComplete: true },
    { file: 'tests/t3-throws.test.mjs', outcome: 'RED', runComplete: true },
  ] });
  assert.ok(out, 'an observation is printed');
  const actual = Object.fromEntries(out.rows.map((r: any) => [r.row, r.actual]));
  assert.deepEqual(actual, { t1: 'GREEN', t3: 'RED', t8: 'UNKNOWN' });
});

// Outcome and completeness are matched separately: the key row t8 is `UNKNOWN, complete false`.
const t8 = (outcome: string, runComplete: boolean) =>
  Object.fromEntries(evalObserve(run, { files: [{ file: 'tests/t8-empty.test.mjs', outcome, runComplete }] }).rows.map((r: any) => [r.row, r.actual])).t8;

test('a completeness mismatch is RED even when the outcome matches', () => {
  assert.equal(t8('UNKNOWN', false), 'GREEN', 'outcome and completeness both match');
  assert.equal(t8('UNKNOWN', true), 'RED', 'the outcome matches, the completeness differs');
});

test('an outcome mismatch is RED even when the completeness matches', () => {
  assert.equal(t8('GREEN', false), 'RED', 'the completeness matches, the outcome differs');
});

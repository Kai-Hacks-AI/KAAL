/*---
id: TC25
guid: fe2947d3-5398-449f-bd7e-282f7293634c
verifies: [03372ae8-5f29-4207-b7a1-01218e0a3e4d]
---*/
// Pass criterion: reasoned conclusions per criterion are reported apart from execution and evidence; a missing or unreasoned one is undetermined; no decision field.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cli, conformsToShares, work } from './support.ts';

test('REQ6: a review is validated by reasoned judgement without a decision', (t) => {
  const definition = { scope: 'package@rev', reference: 'baseline@earlier', criteria: ['a', 'b', 'c', 'd'] };
  const findings = {
    version: 'kaal-reviews/findings@1',
    reviewer: { kind: 'human', name: 'a reviewer' },
    conclusions: [
      { criterion: 'a', conclusion: 'met', reasoning: 'the intent is stated and the outcome matches it' },
      { criterion: 'b', conclusion: 'not-met', reasoning: 'the outcome contradicts the intent', recommendations: ['restore the stated behaviour'] },
      { criterion: 'd', conclusion: 'met' },
    ],
  };
  const dir = work({ 'd.json': JSON.stringify(definition), 'f.json': JSON.stringify(findings) });
  const result = cli(['validate', 'd.json', '--findings', 'f.json'], dir);
  assert.equal(result?.version, 'kaal-reviews/validation@1');
  assert.ok(result.execution !== undefined && result.conclusions !== undefined, 'execution is reported apart from the conclusions');
  assert.ok(Array.isArray(result.evidence ?? []), 'evidence is kept apart');
  const c = Object.fromEntries((result.conclusions ?? []).map((x: any) => [x.criterion, x]));
  assert.equal(c.a.conclusion, 'met');
  assert.equal(c.b.conclusion, 'not-met');
  assert.deepEqual(c.b.recommendations, ['restore the stated behaviour']);
  assert.equal(c.c.conclusion, 'undetermined', 'no conclusion for a criterion is undetermined');
  assert.equal(c.d.conclusion, 'undetermined', 'a conclusion without reasoning is undetermined');
  for (const k of ['decision', 'verdict', 'pass', 'approve']) assert.ok(!(k in result), `the result has no ${k} field`);
  const conforms = conformsToShares(result, dir);
  if (conforms === undefined) return t.skip('UNKNOWN: SHARES is not installed, so conformance to its contract is not established');
  assert.ok(conforms, 'the result conforms to the SHARES contract');
});

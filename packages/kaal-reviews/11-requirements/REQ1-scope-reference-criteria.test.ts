/*---
id: TC2
guid: 4f056d87-cd95-4267-b106-f733f1933c8d
verifies: [735004e5-a10b-4372-b8a8-9ac0d50c5a18]
---*/
// Pass criterion: A complete definition is accepted; a missing reference is incomplete; criteria equal to the reference are overlapping.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cli, work } from './support.ts';

const def = (o: object) => JSON.stringify({ scope: 'package@rev', reference: 'baseline@earlier', criteria: ['6e70e1f1-c976-47fd-b8c1-a495fa88ab43'], ...o });

test('REQ1: scope, reference and criteria are mandatory and distinct', () => {
  const ok = cli(['validate', 'd.json'], work({ 'd.json': def({}) }));
  assert.equal(ok?.complete, true, 'a complete definition is accepted');
  const noRef = cli(['validate', 'd.json'], work({ 'd.json': def({ reference: undefined }) }));
  assert.deepEqual(noRef?.missing, ['reference']);
  const same = cli(['validate', 'd.json'], work({ 'd.json': def({ criteria: ['baseline@earlier'] }) }));
  assert.equal(same?.overlap, true, 'criteria that restate the reference overlap');
});

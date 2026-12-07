/*---
id: TC1
guid: 6cf2e3c3-2913-4903-be2c-29edbc9d99b6
verifies: [d797e343-49b1-403f-aac0-20d66327f8b5]
---*/
// Pass criterion: Each valid declaration is listed once; an invalid file and a duplicate id are named as such and never silently skipped.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codes, declare, guards, point, workspace } from './support.ts';

test('declared protection points are registered, problems are named', () => {
  const dir = workspace({
    'a/guards.json': declare(point('P1', 'admission', 'into hotfixing', ['c1'])),
    'b/guards.json': declare(point('P2', 'exit', 'into main', ['c2'])),
    'bad/guards.json': '{ not json',
    'dup/guards.json': declare(point('P1', 'admission', 'elsewhere')),
  });
  const { detail } = guards(['register', dir]);
  assert.ok(detail, 'a result is printed');
  assert.deepEqual(detail.points.map((p: any) => p.id).sort(), ['P1', 'P2']);
  const named = JSON.stringify(detail.problems);
  assert.ok(named.includes('bad') && named.includes('dup'), 'the unusable files are named');
});

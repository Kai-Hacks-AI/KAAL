/*---
id: TC8
guid: 527a205d-2fa7-4afc-9394-e5d7d83798d5
verifies: [db950f27-bdfc-4bba-b748-f4da602e93c7]
---*/
// Pass criterion: The output of register and trace has no verdict, enforcement, wiring or classification field.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codes, declare, guards, point, workspace } from './support.ts';

test('facts only', () => {
  const dir = workspace({ 'guards.json': declare(point('P1', 's', 'here', ['c'])) });
  for (const out of [guards(['register', dir]), guards(['trace', 'c', dir])]) {
    assert.ok(out.detail, 'a result is printed');
    for (const key of ['verdict', 'passed', 'met', 'wired', 'enforced', 'classification']) assert.equal(key in out.detail, false);
  }
});

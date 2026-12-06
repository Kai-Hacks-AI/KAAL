/*---
id: TC806
guid: f8cec73c-d1ca-42b6-a81b-90b57f416d77
verifies: [57042b7c-d278-4dac-ba01-726ca7ac2b79]
---*/
// Target Case, RED until the DO delivers the DETECTS library and `kaal-detects list`. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, library, run, shipped } from './support.ts';

test('REQ6: hotfix concept', async () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  const text = r.text.toLowerCase();
  for (const need of ['recorded', 'declared elements', 'travels alone', 'red', 'green', 'side']) assert.ok(text.includes(need), 'help states: ' + need);
  for (const forbidden of ['ruleset', 'merge queue', 'hotfixing', 'required check']) assert.ok(!text.includes(forbidden), 'help names no consumer specific: ' + forbidden);
});

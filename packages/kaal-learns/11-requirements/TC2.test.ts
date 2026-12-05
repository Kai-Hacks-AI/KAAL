/*---
id: TC2
guid: ecb30173-f17b-4817-b0c3-f1ed06cdcd7e
verifies: [0b93c0df-aa05-4458-9645-d69a7a8dba4e]
---*/
// RED at PLAN: the check does not exist yet (GAP1).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, codes, conforming, pkg, record } from './support.ts';

test('TC2: drifted spellings and the legacy folder are reported as drifted-location with their file', () => {
  for (const f of ['20-learning/retros/RT1.md', '20-learnings/rehearsal/RH1/definition.json', '02-learnings/retros/RT1.md']) {
    const r = check(pkg({ ...conforming(), [f]: record('RT9') }));
    assert.deepEqual(codes(r, f), ['drifted-location'], `${f} is reported`);
  }
});

/*---
id: TC807
guid: ee977833-0ada-439c-8539-5eda86c96e05
verifies: [fd16b29f-124b-497b-be12-e3bd788df00b]
---*/
// Target Case, RED until the DO delivers the DETECTS library and `kaal-detects list`. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, library, run, shipped } from './support.ts';

test('REQ7: independence', async () => {
  const sources = shipped();
  assert.ok(sources.length > 0, 'the built package exists');
  for (const s of sources) assert.ok(!/child_process|node:os|spawn|octokit|git\b/.test(s), 'no Git, GitHub, OS or process facility');
});

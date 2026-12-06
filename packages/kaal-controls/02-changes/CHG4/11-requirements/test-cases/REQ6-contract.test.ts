/*---
id: TC906
guid: 2becb876-c70f-4920-bb04-d9c716f623a9
verifies: [31dcb3aa-0530-4f1d-8aef-b5526d4d8e41]
---*/
// Target Case, RED until the DO delivers the hotfix check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('REQ6: contract', async () => {
  const w = world({ stage: 'admission' });
  const r = check(w);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.tool, 'kaal-controls');
  assert.equal(r.result.detail?.stage, 'admission');
  assert.ok(Array.isArray(r.result.detail?.cases) && Array.isArray(r.result.detail?.findings), 'evidence is in detail');
  const sources = shipped();
  assert.ok(sources.length > 0, 'the command ships built sources');
  for (const text of sources) {
    assert.ok(!/kaal-tests|kaal-detects/.test(text.replace(/kaal-tests\/observer@1/g, '')), 'no import of TESTS or DETECTS');
    assert.ok(!/child_process|node:child_process|\bgit\b/.test(text), 'no process, Git or GitHub');
  }
});

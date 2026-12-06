/*---
id: TC1006
guid: 763de6b4-8c63-4085-ae25-74b61ff6b7d2
verifies: [d8dff31f-8dbb-45fb-b8bd-992a75634061]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('GAP6 is closed', async () => {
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

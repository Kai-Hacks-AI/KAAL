/*---
id: TC506
guid: 6ee91d0f-84ac-4fd8-b02a-2c7f7bb23790
verifies: [1c72c775-983f-4a9c-9f90-9751596b96e0]
---*/
// Target Case, RED until the DO delivers the debt engine. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run, shipped } from './support.ts';

test('REQ6: contract', async () => {
  const w = world();
  const r = run(['detect', 'debt', w.rule, w.report]);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.tool, 'kaal-controls');
  assert.ok(Array.isArray(r.result.detail?.kinds?.planned) && Array.isArray(r.result.detail?.findings), 'evidence is in detail');
  assert.deepEqual(Object.keys(r.result.detail?.kinds ?? {}).sort(), ['accepted', 'known', 'planned', 'regression'], 'one engine, four kinds in the evidence');
  const sources = shipped();
  assert.ok(sources.length > 0, 'the command ships built sources');
  for (const text of sources) {
    assert.ok(!/kaal-tests/.test(text.replace(/kaal-tests\/observer@1/g, '')), 'no import of TESTS');
    assert.ok(!/02-changes|11-requirements|\.test\.ts/.test(text), 'no reading of the CHANGES, PLANS or TESTS layouts');
    assert.ok(!/child_process|node:child_process|\bgit\b/.test(text), 'no process, Git or GitHub');
  }
});

/*---
id: TC606
guid: 41ead250-c5e4-462f-9d20-2fc3d02215a1
verifies: [f0cecaae-dbf6-45b3-8cec-5a1ea72f95b2]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, run, shipped } from './support.ts';

test('GAP6 is closed', async () => {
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

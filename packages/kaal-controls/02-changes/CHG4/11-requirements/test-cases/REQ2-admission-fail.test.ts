/*---
id: TC902
guid: 4d2fc388-1256-4085-9281-24943dd7642a
verifies: [150317e1-e3dd-4f3b-af2d-d635ce8e2838]
---*/
// Target Case, RED until the DO delivers the hotfix check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('REQ2: admission-fail', async () => {
  const g = world({ stage: 'admission', defectCase: 'GREEN' });
  const gr = check(g);
  assert.equal(gr.result.outcome, 'FAIL');
  assert.equal(gr.status, await exitCodeOf(gr.result));
  assert.deepEqual(gr.result.detail?.findings?.map((f: any) => [f.kind, f.case]), [['not-red', g.ids.defectCase]]);
  const e = world({ stage: 'admission', headList: 'empty' });
  assert.deepEqual(check(e).result.detail?.findings?.map((f: any) => f.kind), ['no-red-case']);
  assert.equal(check(e).result.outcome, 'FAIL');
  for (const extra of [{ otherCase: 'UNKNOWN' as const }, { complete: false }]) {
    const m = world({ stage: 'admission', defectCase: 'GREEN', ...extra });
    assert.equal(check(m).result.outcome, 'FAIL', `a GREEN Defect Case is not masked by ${Object.keys(extra)[0]}`);
  }
});

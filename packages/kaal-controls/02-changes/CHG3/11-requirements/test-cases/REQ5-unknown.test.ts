/*---
id: TC505
guid: f92d741c-e7d7-401b-84fc-f76d693079db
verifies: [d5fc417f-8465-443e-9403-ca079ab7532e]
---*/
// Target Case, RED until the DO delivers the planned-RED check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('REQ5: unknown', async () => {
  const cases: Array<[string, ReturnType<typeof world>]> = [
    ['incomplete run', world({ complete: false })],
    ['planned Case missing', world({ blockCase: null })],
    ['a Case that is UNKNOWN', world({ gapCase: 'UNKNOWN' })],
    ['foreign report', world({ schema: 'x/y@1' })],
    ['unplanned RED beside an incomplete run', world({ targetCase: 'RED', complete: false })],
  ];
  const gone = world();
  rmSync(gone.change, { recursive: true });
  rmSync(gone.dir + '/packages', { recursive: true });
  cases.push(['unreadable Change folder', gone]);
  for (const [name, w] of cases) {
    const r = run(['check', w.rule, w.report]);
    assert.equal(r.result.outcome, 'UNKNOWN', name);
    assert.notEqual(r.status, 0, `${name} is never exit 0`);
    assert.equal(r.status, await exitCodeOf(r.result), name);
  }
});

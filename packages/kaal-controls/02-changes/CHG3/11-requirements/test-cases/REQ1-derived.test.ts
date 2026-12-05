/*---
id: TC501
guid: 3a25faef-cfb5-4363-841a-f7a7a488166b
verifies: [5c25d821-b4a1-44dd-bb0a-2c3fa19e314b]
---*/
// Target Case, RED until the DO delivers the planned-RED check. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { world, run, shipped, exitCodeOf } from './support.ts';

test('REQ1: derived', async () => {
  const w = world({ targetCase: 'RED', targeted: true });
  const open = run(['check', w.rule, w.report]);
  assert.equal(open.result.outcome, 'PASS', 'RED gap, block and targeted Cases of the open Change are planned');
  assert.ok(open.result.detail?.planned?.includes(w.ids.targetCase), 'a Case of a target the open gap names is planned');
  const untargeted = world({ targetCase: 'RED' });
  assert.equal(run(['check', untargeted.rule, untargeted.report]).result.outcome, 'FAIL', 'a RED Case of a target no open gap names is unplanned');
  rmSync(w.change, { recursive: true });
  const closed = run(['check', w.rule, w.report]);
  assert.equal(closed.result.outcome, 'FAIL', 'without the open Change the same RED is unplanned');
  assert.ok(closed.result.detail?.findings?.some((f: any) => f.kind === 'unplanned-red' && f.case === w.ids.gapCase), 'the finding names the Case');
});

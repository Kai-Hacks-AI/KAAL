/*---
id: TC319
guid: c18289ef-e15d-436e-8be2-ecf265116818
verifies: [6782f30b-7568-4ec5-acc4-c2e2e787ed33]
---*/
// Target Case, RED until the DO delivers `verify self`. It runs the built command on a copy of the Skill folder alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { builtRoot, run, skillOnly } from './support.ts';

test('REQ18: verify self tests SHARES from the Skill alone', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const alone = skillOnly(root);
  assert.ok(!existsSync(join(alone, 'package.json')), 'the copy holds no root manifest');
  const r = run(alone, ['verify', 'self']);
  assert.equal(r.status, 0, 'a healthy SHARES passes its own self-check');
  assert.equal(r.result.tool, 'kaal-shares verify self');
  assert.equal(r.result.kind, 'deterministic');
  assert.equal(r.result.outcome, 'PASS');
  const cases = r.result.detail?.cases;
  assert.ok(cases && Object.keys(cases).length > 0, 'detail reports the self-check Cases');
  assert.ok(Object.values(cases).every((o) => o === 'GREEN'), 'every Case is GREEN');
  assert.equal(r.result.detail?.complete, true, 'the run is complete');
  assert.equal(run(alone, ['verify', 'self', 'extra']).status, 3, 'an argument is wrong usage');
});

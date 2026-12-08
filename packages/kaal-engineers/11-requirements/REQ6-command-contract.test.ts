/*---
id: TC435
guid: 53afefea-9710-4a82-b1fc-ffc27cc206e3
verifies: [2d4f460f-2c98-4ede-8839-03cae82fcebc]
---*/
// Target Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { file, run, tmp, workflows } from './support.ts';

test('REQ6: every command speaks the SHARES contract', () => {
  for (const h of ['help', '--help', '-h']) {
    const r = run([h]);
    assert.equal(r.status, 0, h);
    assert.ok(r.stdout.length > 0, h);
  }
  const r = run(['verify', 'workflow', file('w.yml', workflows.good)]);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.tool, 'kaal-engineers');
  assert.ok(['PASS', 'FAIL', 'UNKNOWN'].includes(r.result.outcome));
});

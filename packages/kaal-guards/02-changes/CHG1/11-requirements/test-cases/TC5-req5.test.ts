/*---
id: TC5
guid: 8364d28c-7e6d-4831-8170-1bd00d52e329
verifies: [e7f98d76-613d-4acc-ac7c-fdbc5cc9dfec]
---*/
// Pass criterion: The register and the trace work although every check reference names a command that does not exist, and nothing is executed.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { codes, declare, guards, point, workspace } from './support.ts';

test('standalone: check references are opaque', () => {
  const dir = workspace({
    'guards.json': declare(point('P1', 'admission', 'into hotfixing', ['c'], {
      checks: [{ id: 'c', kind: 'tests', ref: `node -e "require('fs').writeFileSync('executed.txt','x')"` }],
    })),
  });
  const reg = guards(['register', dir]);
  assert.ok(reg.detail, 'a result is printed');
  assert.equal(reg.detail.points.length, 1);
  assert.ok(guards(['trace', 'c', dir]).detail);
  assert.equal(existsSync(join(dir, 'executed.txt')), false, 'a check reference is never executed');
});

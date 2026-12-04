/*---
id: T-NFR3
guid: cdaeae3c-9b08-4b1a-8005-8ce62139b014
verifies: [f6fcb2d5-40d7-409c-a5fe-7599e7fb2a27]
---*/
// Pass criterion: package.json has no main, exports or dependency on another KAAL package.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..', '..');
test('nothing depends on kaal-tests and it depends on no other KAAL package', () => {
  const m = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
  assert.equal(m.main, undefined);
  assert.equal(m.exports, undefined);
  const deps = Object.keys({ ...m.dependencies, ...m.peerDependencies, ...m.optionalDependencies });
  assert.deepEqual(deps.filter((d) => d.startsWith('@kaihacksai/')), []);
});

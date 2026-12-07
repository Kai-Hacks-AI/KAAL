/*---
id: TC40
guid: 72f1507b-71b7-4128-945d-682f79e62efc
verifies: [d7decb91-4c94-4ef9-9f41-72ac7f272cb8]
---*/
// Change Case of CHG10: tests the delta only (`package.json` has no `bundleDependencies` and still depends on `@kaihacksai/kaal-shares`). It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const pkg = JSON.parse(readFileSync(fileURLToPath(new URL('../../../package.json', import.meta.url)), 'utf8'));
test('TC40 verifies GAP3: SHARES is a normal dependency, not bundled', () => {
  assert.equal(pkg.bundleDependencies, undefined);
  assert.ok(pkg.dependencies['@kaihacksai/kaal-shares']);
});

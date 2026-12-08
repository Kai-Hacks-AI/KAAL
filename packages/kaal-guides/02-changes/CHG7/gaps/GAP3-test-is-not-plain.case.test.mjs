/*---
id: TC30
guid: cf0bb8bb-7212-4472-9924-6b2183b76340
verifies: [39ee45e4-a544-4026-92a5-ce90b32ba162]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

test('GAP3: test is plain node --test and the rules suite is not discovered by it', () => {
  assert.equal(pkg.scripts?.test, 'node --test');
  assert.ok(!existsSync(new URL('skills/kaal-guides/scripts/skill-rules.test.mjs', root)), 'the rules suite no longer carries a discoverable name');
  assert.ok(existsSync(new URL('skills/kaal-guides/scripts/skill-rules.mjs', root)), 'the rules suite exists under its new name');
});

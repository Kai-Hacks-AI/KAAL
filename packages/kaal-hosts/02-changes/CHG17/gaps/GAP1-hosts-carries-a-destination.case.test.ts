/*---
id: TC55
guid: 7131a64d-2d89-42c7-9bd6-773798a6291a
verifies: [824b3c22-505e-4a36-ba79-d9b9085a8298]
---*/
// Change Case of CHG17: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);

test('TC55 verifies GAP1: HOSTS exports nothing of a destination and holds no source, requirement or Case for one', () => {
  assert.doesNotMatch(readFileSync(new URL('13-source/index.ts', root), 'utf8'), /[Dd]estination/);
  assert.equal(existsSync(new URL('13-source/destination.ts', root)), false);
  assert.equal(existsSync(new URL('11-requirements/req9.md', root)), false);
  assert.equal(existsSync(new URL('11-requirements/TC20.test.ts', root)), false);
});

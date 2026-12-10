/*---
id: TC91
guid: 42933ed3-b78f-435f-9282-d43e8b506ebd
verifies: [1110910f-36b9-4115-86f6-a9b7442291b3]
---*/
// Change Case of CHG24: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);

test('TC91 verifies GAP2: the standard Test names no target and reads no list', () => {
  const file = new URL('13-source/machinery.ts', root);
  assert.ok(existsSync(file), 'the standard Test source exists');
  const source = readFileSync(file, 'utf8');
  assert.doesNotMatch(source, /hosts\.conf/, 'no configuration is read');
  assert.doesNotMatch(source, /kaal-(boots|packages|shares|guides|guards|releases|tests|plans|changes|reviews)\b/, 'no package is named');
});

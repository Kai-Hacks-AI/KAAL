/*---
id: TC306
guid: dff4e0a7-5dc8-4611-9d5a-6077be0b7a40
verifies: [9d2e2e7e-9dbe-4ecf-b4bc-08ba30a350fc]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, library, run, shipped } from './contract-support.ts';

test('REQ6: independence', () => {
  const src = shipped();
  assert.ok(src.length > 0, 'the shipped command exists');
  for (const text of src) {
    assert.doesNotMatch(text, /@kaihacksai\/kaal-(tests|controls|guards|reviews|engineering|packages|boots|guides|hosts)/);
    assert.doesNotMatch(text, /node:child_process|process\.platform|from ['"]node:os['"]|\bgit\b|api\.github\.com/);
  }
});

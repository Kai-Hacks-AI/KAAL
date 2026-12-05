/*---
id: TC105
guid: 37265810-90f8-42ae-8a45-0b40c2585a01
verifies: [ff90b29b-c9ac-4e70-a4b6-6f02c99ba5f3]
---*/
// Target Case, RED until the DO delivers `kaal-controls check`. Id is provisional: Core assigns ids.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { file, report, rule, run, shipped, tmp } from './support.ts';

test('REQ5: the shipped command source', () => {
  const src = shipped();
  assert.ok(src.length > 0, 'the shipped command exists');
  for (const text of src) {
    assert.doesNotMatch(text, /@kaihacksai\/kaal-(tests|guards|reviews|engineering|packages|boots|guides)/);
    assert.doesNotMatch(text, /node:child_process|process\.platform|from ['"]node:os['"]|\bgit\b|api\.github\.com/);
  }
});

/*---
id: TC432
guid: 51108e25-a393-4101-a8a3-fb5c2e2ddf4a
verifies: [3986e391-3413-4068-aa3d-3da9faaed5d1]
---*/
// Target Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, run, tap } from './support.ts';

test('REQ3: positive evidence only', () => {
  const ev = (text: string) => run(['verify', 'evidence', file('t.tap', text)]);
  assert.equal(ev(tap()).status, 0);
  for (const o of [{ fail: 1, pass: 4 }, { cancelled: 1 }, { skipped: 1 }, { todo: 1 }, { pass: 4 }]) assert.equal(ev(tap(o)).status, 1, JSON.stringify(o));
  assert.equal(ev('').status, 2);
  assert.equal(ev(tap({ tests: 0, pass: 0 })).status, 2);
});

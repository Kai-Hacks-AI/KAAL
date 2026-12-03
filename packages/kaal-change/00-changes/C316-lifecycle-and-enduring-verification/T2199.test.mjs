// Case change/T2199 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeOrientation } from '../../lib/folder-orientation.mjs';
export const id = 'change/T2199';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'unreadable claims or an unknown kind make the orientation UNKNOWN naming the cause, never a pass';
export function run() {
  for (const artifacts of [[{ path: 'T1.test.mjs', kind: 'T', claims: 'change/G3' }], [{ path: 'X.md', kind: undefined }], 'none', null]) {
    const r = judgeOrientation({ folder: 'change/C9', artifacts });
    assert.equal(r.verdict, 'UNKNOWN');
    assert.ok(r.message.length > 0);
  }
}
test(id, () => run());

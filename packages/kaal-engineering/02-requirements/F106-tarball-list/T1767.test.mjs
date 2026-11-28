// Case engineering/T1767 tests: engineering/F106
import assert from 'node:assert/strict';
import { run as tool, pack } from './fixture.mjs';
export const id = 'engineering/T1767';
export const tests = ['engineering/F106'];
export const title = 'an unreadable dry run is exit 2 and never a pass; --write writes the sorted list and a second --write changes nothing';
export async function run() {
  const bad = tool('--check', { list: ['package/a.js'], dry: 'not json' });
  assert.equal(bad.status, 2, `an unreadable dry run was not exit 2: ${bad.out}`);
  assert.ok(!/pass|equal|ok/i.test(bad.out), `an unreadable dry run printed a pass: ${bad.out}`);
  const first = tool('--write', { list: [], dry: pack(['b.js', 'a.js']) });
  assert.equal(first.status, 0, `--write failed: ${first.out}`);
  assert.deepEqual(JSON.parse(first.after), ['package/a.js', 'package/b.js'], 'the written list is not the sorted paths');
  const again = tool('--write', { list: JSON.parse(first.after), dry: pack(['b.js', 'a.js']) });
  assert.equal(again.after, first.after, 'a second --write changed the list');
}

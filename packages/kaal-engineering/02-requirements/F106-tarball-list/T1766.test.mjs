// Case engineering/T1766 tests: engineering/F106
import assert from 'node:assert/strict';
import { run as tool, pack } from './fixture.mjs';
export const id = 'engineering/T1766';
export const tests = ['engineering/F106'];
export const title = '--check names each file a dry run holds more or fewer than the list, and exits 1; an equal one exits 0';
export async function run() {
  const list = ['package/a.js', 'package/b.js', 'package/c.js'];
  const drift = tool('--check', { list, dry: pack(['a.js', 'c.js', 'd.js']) });
  assert.equal(drift.status, 1, `a drift was not exit 1: ${drift.out}`);
  assert.match(drift.out, /package\/d\.js/, 'the added file is not named');
  assert.match(drift.out, /package\/b\.js/, 'the removed file is not named');
  const equal = tool('--check', { list, dry: pack(['c.js', 'a.js', 'b.js']) });
  assert.equal(equal.status, 0, `an equal list was not exit 0: ${equal.out}`);
}

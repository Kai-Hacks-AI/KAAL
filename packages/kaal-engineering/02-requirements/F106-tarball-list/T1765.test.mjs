// Case engineering/T1765 tests: engineering/F106
import assert from 'node:assert/strict';
import { read } from './fixture.mjs';
export const id = 'engineering/T1765';
export const tests = ['engineering/F106'];
export const title = 'the Acceptance test reads the tarball list from a file and holds no list of its own; the file is sorted and unique';
export async function run() {
  const test = read('engineering/acceptance/embed.test.mjs');
  assert.ok(test !== null, 'embed.test.mjs is absent');
  assert.ok(!/["']package\/dist\/[a-z-]+\.(js|d\.ts)["']/.test(test), 'embed.test.mjs still holds tarball paths of its own');
  assert.match(test, /tarball-list\.json/, 'embed.test.mjs does not read tarball-list.json');
  const file = read('engineering/acceptance/tarball-list.json');
  assert.ok(file !== null, 'tarball-list.json is absent');
  const list = JSON.parse(file);
  assert.ok(Array.isArray(list) && list.length > 0, 'the list is not a non-empty array');
  assert.deepEqual(list, [...new Set(list)].sort(), 'the list is not sorted and unique');
}

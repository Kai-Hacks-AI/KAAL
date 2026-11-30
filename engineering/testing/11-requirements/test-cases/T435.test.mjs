// Case testing/T435 tests: testing/F183
import assert from 'node:assert/strict';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');

export const id = 'testing/T435';
export const tests = ['testing/F183'];
export const title = 'testing/F183 casesFor lists the Cases that declare nothing or declare the platform, in the order given, without changing its input';

export async function run() {
  const m = await import(pathToFileURL(join(pkg, 'lib/cases.mjs')).href);
  assert.equal(typeof m.casesFor, 'function', 'kaal-testing/cases does not export casesFor');
  const list = [
    { id: 'x/T1', platforms: null }, { id: 'x/T2', platforms: ['win32'] }, { id: 'x/T3', platforms: ['linux', 'darwin'] },
    { id: 'x/T4', platforms: null }, { id: 'x/T5', platforms: ['win32', 'linux'] },
  ];
  const before = JSON.stringify(list);
  const ids = (platform) => m.casesFor(list, platform).map((c) => c.id);
  assert.deepEqual(ids('linux'), ['x/T1', 'x/T3', 'x/T4', 'x/T5']);
  assert.deepEqual(ids('win32'), ['x/T1', 'x/T2', 'x/T4', 'x/T5']);
  assert.deepEqual(ids('darwin'), ['x/T1', 'x/T3', 'x/T4']);
  assert.deepEqual(ids('freebsd'), ['x/T1', 'x/T4'], 'a platform nobody declared still gets the Cases that declare nothing');
  assert.equal(JSON.stringify(list), before, 'casesFor changed its input');
  assert.deepEqual(m.casesFor(list, 'linux'), m.casesFor(list, 'linux'), 'equal input gave different output');
  assert.deepEqual(m.casesFor([], 'linux'), []);
}

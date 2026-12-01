// Case architecture/T2036 tests: architecture/F22, architecture/N2
import assert from 'node:assert/strict';
import { kaalSiblingDependencies } from '../../../../packages/kaal-architecture/lib/records.mjs';
export const id = 'architecture/T2036';
export const tests = ['architecture/F22', 'architecture/N2'];
export const title = 'a third-party dependency is allowed and Foundation and Hosting are allowed, while any other KAAL capability, by any dependency field, is named as a sibling';
export function run() {
  assert.deepEqual(kaalSiblingDependencies({ dependencies: { '@kaihacksai/kaal-hosting': '1', '@kaihacksai/kaal-foundation': '1', yaml: '2', 'cross-spawn': '7' } }), []);
  assert.deepEqual(kaalSiblingDependencies({ dependencies: { '@kaihacksai/kaal-controls': '1' } }), ['@kaihacksai/kaal-controls']);
  assert.deepEqual(kaalSiblingDependencies({ peerDependencies: { 'kaal-testing': '*' }, optionalDependencies: { '@kaihacksai/kaal-graph': '1' } }).sort(), ['@kaihacksai/kaal-graph', 'kaal-testing']);
  assert.deepEqual(kaalSiblingDependencies({}), []);
}

// Case engineering/T1592 tests: engineering/F101
import assert from 'node:assert/strict';
import { srcPath, livePath, read, without } from './fixture.mjs';
export const id = 'engineering/T1592';
export const tests = ['engineering/F101'];
export const title = 'apart from its trigger and concurrency blocks and its display name the source is the live ci.yml, so no job or matrix changes';
export async function run() {
  // The display name is the one line a rename WIRE carries (engineering/C67); the job names, which are the check contexts, stay compared.
  const noName = (t) => without(t).replace(/^name:.*\n/m, '');
  assert.equal(noName(read(srcPath)), noName(read(livePath)), 'the source differs from the live workflow outside the on and concurrency blocks and the display name');
}

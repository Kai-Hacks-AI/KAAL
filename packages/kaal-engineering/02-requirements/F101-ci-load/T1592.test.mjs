// Case engineering/T1592 tests: engineering/F101
import assert from 'node:assert/strict';
import { srcPath, livePath, read, without } from './fixture.mjs';
export const id = 'engineering/T1592';
export const tests = ['engineering/F101'];
export const title = 'apart from its trigger and concurrency blocks the source is the live ci.yml, so no job, matrix or name changes (but the one pending rename)';
export async function run() {
  // Bounded transition (engineering/C67): only the pair source `KAAL tests` / live `KAAL` is tolerated, until Release's rename WIRE installs the source name. Any other name difference still fails, and the WIRE's source change deletes this allowance.
  const name = (t) => /^name:\s*(.*)$/m.exec(t)?.[1]?.trim();
  const src = read(srcPath), live = read(livePath);
  const pending = name(src) === 'KAAL tests' && name(live) === 'KAAL';
  const norm = (t) => (pending ? without(t).replace(/^name:.*\n/m, '') : without(t));
  assert.equal(norm(src), norm(live), 'the source differs from the live workflow outside the on and concurrency blocks (the display name may differ only as the pending C67 rename)');
}

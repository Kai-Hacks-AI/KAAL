// Case release/T1806 tests: release/C204. The install judge accepts the removal of a declared target and refuses every other removal. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1806';
export const tests = ['release/C204'];
export const title = 'the install judge accepts a removal with the right preimage and no source on main, and refuses every other removal';
export async function run() {
  const { judge } = await import(pathToFileURL(join(repo, 'engineering/release-management/05-src/wiring/wire-judge.mjs')).href);
  const sha = (s) => `sha:${s}`;
  const T = '.github/workflows/old.yml';
  const ctx = { onMain: (p) => p === 'live/source', baseText: (p) => (p === T ? 'OLD' : undefined), hash: sha };
  const pair = { kind: 'remove', source: 'retired/source', target: T, sha256: sha('OLD') };
  const gone = { path: T, removed: true };
  const ok = (changed, pairs) => judge({ changed, pairs, ...ctx });
  assert.equal(ok([gone], [pair]), true, 'a right removal is accepted');
  assert.equal(ok([gone], [{ ...pair, sha256: sha('OTHER') }]), false, 'the wrong preimage hash is accepted');
  assert.equal(ok([gone], [{ ...pair, source: 'live/source' }]), false, 'a removal whose source is still on main is accepted');
  assert.equal(ok([{ path: T, text: 'OLD' }], [pair]), false, 'a file still present is accepted as removed');
  assert.equal(ok([gone, { path: '.github/workflows/x.yml', text: 'x' }], [pair]), false, 'an undeclared extra change is accepted');
  assert.equal(ok([], [pair]), false, 'a declared target that did not change is accepted');
  assert.equal(ok([{ path: 'engineering/x', removed: true }], [{ ...pair, target: 'engineering/x' }]), false, 'a removal outside a wirable location is accepted');
  assert.equal(ok([gone], [{ ...pair, target: '.github/workflows/never-existed.yml' }]), false, 'a removal with no preimage on main is accepted');
  // a copy is still a copy
  const copy = { kind: 'copy', source: 'live/source', target: '.github/workflows/c.yml', text: 'D' };
  assert.equal(ok([{ path: copy.target, text: 'D' }], [copy]), true, 'a copy is still accepted');
  assert.equal(ok([{ path: copy.target, text: 'D2' }], [copy]), false, 'a changed copy is still refused');
}

// Case engineering/T1775 tests: engineering/F108
import assert from 'node:assert/strict';
import { repo, commit, git, put, caseText, gather, SOURCE } from './fixture.mjs';
export const id = 'engineering/T1775';
export const tests = ['engineering/F108'];
export const title = 'a path a merge brings from the branch the pull request goes into is inherited, and what the author resolved or added in the merge is own';
export async function run() {
  const dir = repo();
  commit(dir, 'base', { 'pkg/lib/x.mjs': 'export const x = 1;\n', 'pkg/lib/z.mjs': 'export const z = 1;\n', 'pkg/00-changes/C9/T1.test.mjs': caseText('pkg/T1') });
  git(dir, 'checkout', '-q', '-b', 'pr');
  const own = commit(dir, 'own change', { 'pkg/lib/x.mjs': 'export const x = 2;\n', 'pkg/lib/z.mjs': 'export const z = 2;\n' });
  git(dir, 'checkout', '-q', 'main');
  // The branch the pull request goes into moves on: a new file, and a change of z that conflicts with the author's.
  commit(dir, 'main moves', { 'pkg/lib/y.mjs': 'export const y = 1;\n', 'pkg/lib/z.mjs': 'export const z = 3;\n' });
  const tip = git(dir, 'rev-parse', 'HEAD');
  git(dir, 'checkout', '-q', 'pr');
  const merged = spawnMerge(dir, 'main');
  assert.ok(merged, 'the fixture did not conflict as built');
  const head = git(dir, 'rev-parse', 'HEAD');
  const out = gather(dir, { base: tip, head, observed: {}, source: SOURCE });
  assert.equal(out.status, 0, 'the command failed: ' + out.stderr);
  const commits = out.facts.commits;
  assert.deepEqual(commits.map((c) => c.id), [own, head], 'the pull request\'s own commits are the own change and the merge; what main holds is not judged');
  const m = commits[1];
  assert.equal(m.parents.length, 2, 'the merge lost a parent');
  const by = Object.fromEntries(m.changed.map((c) => [c.path, c]));
  assert.equal(by['pkg/lib/y.mjs']?.origin, 'inherited', 'a path main brought in is not inherited');
  assert.equal(by['pkg/lib/z.mjs']?.origin, 'own', 'the author\'s resolution of a conflict is not own');
  assert.equal(by['pkg/lib/z.mjs']?.role, 'implementation');
  // A merge that only brings the base in has no own path at all.
  git(dir, 'checkout', '-q', 'main');
  const tip2 = commit(dir, 'main moves again', { 'pkg/lib/w.mjs': 'export const w = 1;\n' });
  git(dir, 'checkout', '-q', 'pr');
  git(dir, '-c', 'core.editor=true', 'merge', '-q', '--no-ff', '-m', 'sync', 'main');
  const only = gather(dir, { base: tip2, head: git(dir, 'rev-parse', 'HEAD'), observed: {}, source: SOURCE }).facts.commits.at(-1);
  assert.ok(only.changed.length > 0 && only.changed.every((c) => c.origin === 'inherited'), 'a merge that only brings the base in has an own path');
}
// Merges `branch`; the conflict on z.mjs is resolved by the author with a content neither parent has.
function spawnMerge(dir, branch) {
  try { git(dir, 'merge', '--no-ff', '-m', 'sync', branch); return false; } catch { /* the expected conflict on z.mjs */ }
  put(dir, { 'pkg/lib/z.mjs': 'export const z = 4;\n' });
  git(dir, 'add', '-A');
  git(dir, '-c', 'core.editor=true', 'commit', '-q', '-m', 'sync');
  return true;
}

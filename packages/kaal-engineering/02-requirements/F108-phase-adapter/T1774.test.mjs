// Case engineering/T1774 tests: engineering/F108
import assert from 'node:assert/strict';
import { repo, commit, caseText, gather, SOURCE } from './fixture.mjs';
export const id = 'engineering/T1774';
export const tests = ['engineering/F108'];
export const title = 'the facts name the own commits of a pull request in order, with the status, role and origin of each changed path, and a role nobody declared is UNKNOWN';
export async function run() {
  const dir = repo();
  const base = commit(dir, 'base', { 'pkg/lib/x.mjs': 'export const x = 1;\n', 'pkg/00-changes/C9/T1.test.mjs': caseText('pkg/T1') });
  const c1 = commit(dir, 'adds a Case', { 'pkg/00-changes/C9/T8.red.mjs': caseText('pkg/T8') });
  const c2 = commit(dir, 'implements', { 'pkg/lib/x.mjs': 'export const x = 2;\n' });
  const c3 = commit(dir, 'records', { 'pkg/00-changes/C9/C9.md': '# C9\n' });
  const observed = { [base]: { 'pkg/T1': 'GREEN' }, [c1]: { 'pkg/T1': 'GREEN', 'pkg/T8': 'RED' }, [c2]: { 'pkg/T1': 'GREEN', 'pkg/T8': 'GREEN' }, [c3]: { 'pkg/T1': 'GREEN', 'pkg/T8': 'GREEN' } };
  const out = gather(dir, { base, head: c3, observed, source: SOURCE });
  assert.equal(out.status, 0, 'the command failed: ' + out.stderr);
  const commits = out.facts.commits;
  assert.deepEqual(commits.map((c) => c.id), [c1, c2, c3], 'the commits are not the pull request\'s own, in order (the base commit must not be among them)');
  assert.deepEqual(commits.map((c) => c.parents), [[base], [c1], [c2]], 'the parents are wrong');
  assert.deepEqual(commits[0].changed, [{ path: 'pkg/00-changes/C9/T8.red.mjs', status: 'A', role: 'case', origin: 'own' }]);
  assert.deepEqual(commits[1].changed, [{ path: 'pkg/lib/x.mjs', status: 'M', role: 'implementation', origin: 'own' }]);
  assert.deepEqual(commits[2].changed, [{ path: 'pkg/00-changes/C9/C9.md', status: 'A', role: 'record', origin: 'own' }]);
  // Nobody declared which paths are implementation: the role of a path that is not a Case is not guessed.
  const blind = gather(dir, { base, head: c3, observed });
  assert.equal(blind.status, 0);
  assert.equal(blind.facts.commits[1].changed[0].role, 'UNKNOWN', 'an undeclared role was guessed');
  assert.equal(blind.facts.commits[0].changed[0].role, 'case', 'a Case file is a Case with or without a declaration');
}

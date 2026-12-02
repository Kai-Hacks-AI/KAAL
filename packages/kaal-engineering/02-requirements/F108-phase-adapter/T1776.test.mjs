// Case engineering/T1776 tests: engineering/F108
import assert from 'node:assert/strict';
import { repo, commit, git, caseText, gather, SOURCE } from './fixture.mjs';
export const id = 'engineering/T1776';
export const tests = ['engineering/F108'];
export const title = 'the Case states before and after each commit come from the observation, a delivery rename leaves the digest, an edit changes it, and a missing observation is UNKNOWN and never a pass';
export async function run() {
  const dir = repo();
  const base = commit(dir, 'base', { 'pkg/lib/x.mjs': 'export const x = 1;\n', 'pkg/00-changes/C9/T1.test.mjs': caseText('pkg/T1') });
  const add = commit(dir, 'adds T8', { 'pkg/00-changes/C9/T8.red.mjs': caseText('pkg/T8', "// see ./T8.red.mjs\n") });
  git(dir, 'mv', 'pkg/00-changes/C9/T8.red.mjs', 'pkg/00-changes/C9/T8.test.mjs');
  const rename = commit(dir, 'delivery rename', { 'pkg/00-changes/C9/T8.test.mjs': caseText('pkg/T8', "// see ./T8.test.mjs\n") });
  const edit = commit(dir, 'edits T8', { 'pkg/00-changes/C9/T8.test.mjs': caseText('pkg/T8', "// see ./T8.test.mjs\nexport const note = 1;\n") });
  const observed = { [base]: { 'pkg/T1': 'GREEN' }, [add]: { 'pkg/T1': 'GREEN', 'pkg/T8': 'RED' }, [rename]: { 'pkg/T1': 'GREEN', 'pkg/T8': 'RED' } /* edit: not observed */ };
  const out = gather(dir, { base, head: edit, observed, source: SOURCE });
  assert.equal(out.status, 0, 'the command failed: ' + out.stderr);
  const [c1, c2, c3] = out.facts.commits;
  assert.deepEqual(Object.keys(c1.before.cases), ['pkg/T1']);
  assert.equal(c1.before.cases['pkg/T1'].verdict, 'GREEN');
  assert.equal(c1.after.cases['pkg/T8'].verdict, 'RED', 'the observed verdict is not the one given');
  assert.equal(typeof c1.after.cases['pkg/T8'].digest, 'string');
  assert.equal(c2.after.cases['pkg/T8'].digest, c1.after.cases['pkg/T8'].digest, 'a rename of .red.mjs to .test.mjs changed the digest');
  assert.ok(c2.changed.every((c) => c.role === 'case'), 'the delivery rename touches only Case files')
  assert.notEqual(c3.after.cases['pkg/T8'].digest, c2.after.cases['pkg/T8'].digest, 'an edit of the Case did not change the digest');
  // The third commit was never observed: its verdicts are UNKNOWN, never carried over from the commit before.
  for (const [cid, v] of Object.entries(c3.after.cases)) assert.equal(v.verdict, 'UNKNOWN', `${cid} passed without an observation`);
  assert.ok(Object.keys(c3.after.cases).includes('pkg/T8'), 'a Case of an unobserved revision vanished instead of being UNKNOWN');
}

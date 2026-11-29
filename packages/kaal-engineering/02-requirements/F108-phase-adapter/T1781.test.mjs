// Case engineering/T1781 tests: engineering/F108
import assert from 'node:assert/strict';
import { repo, commit, git, caseText, gather, SOURCE } from './fixture.mjs';
export const id = 'engineering/T1781';
export const tests = ['engineering/F108'];
export const title = 'the digest of a Case never conceals a substantive edit: only the suffix of a reference to a Case file is read as one, anything else that changes changes the digest';
export async function run() {
  const dir = repo();
  const text = (imports, extra = '') => caseText('pkg/T8', `import './helper.test.mjs';\n${imports}\n${extra}`);
  const path = 'pkg/00-changes/C9/T8.test.mjs';
  const base = commit(dir, 'base', { 'pkg/lib/x.mjs': 'export const x = 1;\n', 'pkg/00-changes/C9/T9.red.mjs': caseText('pkg/T9'), [path]: text("import './T9.red.mjs';") });
  git(dir, 'mv', 'pkg/00-changes/C9/T9.red.mjs', 'pkg/00-changes/C9/T9.test.mjs');
  const sibling = commit(dir, 'a sibling Case is renamed for delivery', { [path]: text("import './T9.test.mjs';") });
  const helper = commit(dir, 'the Case imports another file', { [path]: text("import './T9.test.mjs';").replace('./helper.test.mjs', './helper.red.mjs') });
  const mixed = commit(dir, 'a rename and an edit together', { [path]: text("import './T9.red.mjs';", 'export const skipped = true;') });
  const observed = Object.fromEntries([base, sibling, helper, mixed].map((s) => [s, { 'pkg/T8': 'RED', 'pkg/T9': 'RED' }]));
  const out = gather(dir, { base, head: mixed, observed, source: SOURCE });
  assert.equal(out.status, 0, 'the command failed: ' + out.stderr);
  const [c1, c2, c3] = out.facts.commits;
  const d = (c, k = 'after') => c[k].cases['pkg/T8'].digest;
  assert.equal(d(c1), d(c1, 'before'), 'the delivery rename of a sibling Case changed the digest of the Case that names it');
  assert.notEqual(d(c2), d(c1), 'a change of which non-Case file the Case imports left the digest unchanged: a behavioral edit was concealed');
  assert.notEqual(d(c3), d(c2), 'an edit made together with a suffix change left the digest unchanged');
}

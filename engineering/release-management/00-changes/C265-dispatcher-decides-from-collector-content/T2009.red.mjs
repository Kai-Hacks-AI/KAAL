// Case release/T2009 tests: release/C265. Both verdicts PASS permits raising, subject to the existing guards; the title comes from the carried Changes, not from a PR. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2009';
export const tests = ['release/C265'];
export const title = 'both readiness verdicts PASS permit a raise from the carried Changes, and the existing guards still hold';
export async function run() {
  const { decideRaiseFromContent } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/promotion-raise/decide.mjs`).href);
  const ready = { collector: 'kaal/release/x-y', aheadOfMain: 2, open: [], merged: [{ number: 9, title: 'whatever', body: 'free text' }],
    verdicts: { demand: 'PASS', verify: 'PASS' }, carried: [{ id: 'release/C1', title: 'the thing' }] };
  const d = decideRaiseFromContent(ready);
  assert.equal(d.action, 'raise', 'both PASS is not raised');
  assert.match(d.title, /release\/C1/, 'the title is not built from the carried Change');
  for (const [why, facts] of [['already open', { ...ready, open: [{ number: 5, base: 'main', head: 'kaal/release/x-y', title: 'p' }] }], ['nothing to promote', { ...ready, aheadOfMain: 0 }], ['not a collector', { ...ready, collector: 'feature/x' }]]) {
    assert.equal(decideRaiseFromContent(facts).action, 'skip', `${why} is raised although both verdicts PASS`);
  }
}

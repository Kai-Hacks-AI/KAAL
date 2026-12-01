// Case release/T2009 tests: release/C265. A collector whose content is complete is raised whatever its PR title and body say. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2009';
export const tests = ['release/C265'];
export const title = 'decide raises from complete collector content, not from the title or body of a PR';
export async function run() {
  const { decideRaiseFromContent } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/promotion-raise/decide.mjs`).href);
  const facts = { collector: 'kaal/release/x-y', aheadOfMain: 2, open: [], merged: [{ number: 9, title: 'whatever', body: 'free text' }],
    content: { carried: [{ id: 'release/C1', title: 'the thing' }], retros: [{ reflects: ['release/C1'], form: true }], casesGreen: true } };
  const d = decideRaiseFromContent(facts);
  assert.equal(d.action, 'raise', 'complete content is not raised');
  assert.match(d.title, /release\/C1/, 'the title is not built from the carried Change');
}

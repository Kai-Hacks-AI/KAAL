// Case release/T2010 tests: release/C265. A conventional ACT title and body do not raise a collector whose content is incomplete. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2010';
export const tests = ['release/C265'];
export const title = 'a conventional ACT title and body do not raise a collector with an unreflected Change';
export async function run() {
  const { decideRaiseFromContent } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/promotion-raise/decide.mjs`).href);
  const facts = { collector: 'kaal/release/x-y', aheadOfMain: 2, open: [], merged: [{ number: 9, title: 'ACT: x', body: '## Change\n\nrelease/C1\n\n## Records\n' }],
    content: { carried: [{ id: 'release/C1', title: 't' }, { id: 'release/C2', title: 'u' }], retros: [{ reflects: ['release/C1'], form: true }], casesGreen: true } };
  assert.notEqual(decideRaiseFromContent(facts).action, 'raise', 'an unreflected Change was raised on its title and body');
}

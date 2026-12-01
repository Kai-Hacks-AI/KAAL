// Case release/T2010 tests: release/C265. Either verdict FAIL or UNKNOWN prevents raising, whatever the last merged PR looks like. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2010';
export const tests = ['release/C265'];
export const title = 'a FAIL or an UNKNOWN verdict prevents raising, even behind a conventional ACT title and body';
export async function run() {
  const { decideRaiseFromContent } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/promotion-raise/decide.mjs`).href);
  const base = { collector: 'kaal/release/x-y', aheadOfMain: 2, open: [], merged: [{ number: 9, title: 'ACT: x', body: '## Change\n\nrelease/C1\n\n## Records\n' }], carried: [{ id: 'release/C1', title: 't' }] };
  for (const demand of ['PASS', 'FAIL', 'UNKNOWN']) for (const verify of ['PASS', 'FAIL', 'UNKNOWN']) {
    const d = decideRaiseFromContent({ ...base, verdicts: { demand, verify } });
    if (demand === 'PASS' && verify === 'PASS') continue;
    assert.equal(d.action, 'skip', `demand ${demand} and verify ${verify} was raised`);
    assert.ok(d.reason, 'the skip names no reason');
  }
}

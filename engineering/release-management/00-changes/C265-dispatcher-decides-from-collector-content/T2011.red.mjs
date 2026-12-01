// Case release/T2011 tests: release/C265. A missing verdict prevents raising; the decision reads neither a title nor a body. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2011';
export const tests = ['release/C265'];
export const title = 'a missing or malformed verdict prevents raising, and the decision reads no PR title or body';
export async function run() {
  const mod = `${repo}/engineering/release-management/05-src/promotion-raise/decide.mjs`;
  const { decideRaiseFromContent } = await import(pathToFileURL(mod).href);
  const base = { collector: 'kaal/release/x-y', aheadOfMain: 2, open: [], merged: [], carried: [{ id: 'release/C1', title: 't' }] };
  for (const [why, verdicts] of [['no verdicts at all', undefined], ['no demand', { verify: 'PASS' }], ['no verify', { demand: 'PASS' }], ['demand undefined', { demand: undefined, verify: 'PASS' }], ['not a verdict', { demand: 'MAYBE', verify: 'PASS' }], ['a bare true', { demand: true, verify: 'PASS' }]]) {
    assert.equal(decideRaiseFromContent({ ...base, verdicts }).action, 'skip', `${why} was raised`);
  }
  const fn = /export function decideRaiseFromContent[\s\S]*?\n}\n/.exec(readFileSync(mod, 'utf8'))?.[0] ?? '';
  assert.ok(fn.length > 0, 'decideRaiseFromContent is not there');
  assert.doesNotMatch(fn, /\.(title|body)\b/, 'the content decision reads a title or a body');
}

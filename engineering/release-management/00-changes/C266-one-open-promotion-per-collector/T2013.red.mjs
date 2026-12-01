// Case release/T2013 tests: release/C266. Unreadable carried Changes are UNKNOWN; the Dispatcher skips a collector already carried by an open promotion under another head. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2013';
export const tests = ['release/C266'];
export const title = 'unreadable carried Changes are UNKNOWN, and the Dispatcher does not raise a collector whose Changes an open promotion already carries';
export async function run() {
  const base = `${repo}/engineering/release-management/05-src/promotion-raise`;
  const { judgeOnePromotionPerSource } = await import(pathToFileURL(`${base}/one-promotion.mjs`).href);
  assert.equal(judgeOnePromotionPerSource({ promotions: [{ number: 1, head: 'kaal/a/x', carried: undefined }] }).verdict, 'UNKNOWN');
  const { decideRaiseFromContent } = await import(pathToFileURL(`${base}/decide.mjs`).href);
  const facts = { collector: 'kaal/a/x', aheadOfMain: 1, open: [], merged: [],
    content: { carried: [{ id: 'a/C1', title: 't' }], retros: [{ reflects: ['a/C1'], form: true }], casesGreen: true },
    openPromotions: [{ number: 5, head: 'copy/x', carried: ['a/C1'] }] };
  assert.notEqual(decideRaiseFromContent(facts).action, 'raise', 'raised although an open promotion carries the same Change');
}

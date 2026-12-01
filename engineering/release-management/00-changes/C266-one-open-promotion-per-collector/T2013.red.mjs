// Case release/T2013 tests: release/C266. UNKNOWN is UNKNOWN; the Dispatcher raises only on PASS and never on FAIL, UNKNOWN or a missing verdict; the branch-level guard stays independent. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2013';
export const tests = ['release/C266'];
export const title = 'unreadable carried Changes are UNKNOWN; the Dispatcher raises only on a PASS verdict of this control, and the already-open guard stays independent';
export async function run() {
  const base = `${repo}/engineering/release-management/05-src/promotion-raise`;
  const { judgeOnePromotionPerSource } = await import(pathToFileURL(`${base}/one-promotion.mjs`).href);
  assert.equal(judgeOnePromotionPerSource({ promotions: [{ number: 1, head: 'kaal/a/x', carried: undefined }] }).verdict, 'UNKNOWN');
  const { decideRaiseFromContent } = await import(pathToFileURL(`${base}/decide.mjs`).href);
  const ready = { collector: 'kaal/a/x', aheadOfMain: 1, open: [], merged: [], carried: [{ id: 'a/C1', title: 't' }], verdicts: { demand: 'PASS', verify: 'PASS' } };
  assert.equal(decideRaiseFromContent({ ...ready, overlap: 'PASS' }).action, 'raise', 'a PASS verdict does not permit a raise');
  for (const overlap of ['FAIL', 'UNKNOWN', undefined, 'MAYBE', true]) assert.equal(decideRaiseFromContent({ ...ready, overlap }).action, 'skip', `an overlap verdict of ${overlap} permitted a raise`);
  const open = [{ number: 5, base: 'main', head: 'kaal/a/x', title: 'p' }];
  assert.equal(decideRaiseFromContent({ ...ready, open, overlap: 'PASS' }).action, 'skip', 'the branch-level guard is not independent of the control');
}

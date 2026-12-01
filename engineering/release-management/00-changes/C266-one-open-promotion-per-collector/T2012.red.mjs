// Case release/T2012 tests: release/C266. At most one open promotion per collector, judged by the Changes carried, not by the head name. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2012';
export const tests = ['release/C266'];
export const title = 'two open promotions that carry the same Change are FAIL whatever their heads are called; disjoint ones PASS';
export async function run() {
  const { judgeOnePromotionPerSource } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/promotion-raise/one-promotion.mjs`).href);
  const p = (number, head, ...carried) => ({ number, head, carried });
  assert.equal(judgeOnePromotionPerSource({ promotions: [p(1, 'kaal/a/x', 'a/C1'), p(2, 'kaal/b/y', 'b/C2')] }).verdict, 'PASS');
  const same = judgeOnePromotionPerSource({ promotions: [p(1, 'kaal/a/x', 'a/C1'), p(2, 'copy/x', 'a/C1', 'a/C3')] });
  assert.equal(same.verdict, 'FAIL');
  assert.match(JSON.stringify(same), /a\/C1/, 'the shared Change is not named');
  assert.equal(judgeOnePromotionPerSource({ promotions: [p(1, 'kaal/a/x', 'a/C1'), p(2, 'kaal/a/x', 'a/C1')] }).verdict, 'FAIL');
}

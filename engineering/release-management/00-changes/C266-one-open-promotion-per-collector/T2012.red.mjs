// Case release/T2012 tests: release/C266. No Change id is carried by two open promotions, whatever the heads are called; the verdict never derives collector identity. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2012';
export const tests = ['release/C266'];
export const title = 'two open promotions that carry the same Change are FAIL whatever their heads are called; disjoint ones PASS; head names decide nothing';
export async function run() {
  const { judgeOnePromotionPerSource } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/promotion-raise/one-promotion.mjs`).href);
  const p = (number, head, ...carried) => ({ number, head, carried });
  const v = (...promotions) => judgeOnePromotionPerSource({ promotions });
  assert.equal(v(p(1, 'kaal/a/x', 'a/C1'), p(2, 'kaal/b/y', 'b/C2')).verdict, 'PASS');
  const same = v(p(1, 'kaal/a/x', 'a/C1'), p(2, 'copy/x', 'a/C1', 'a/C3'));
  assert.equal(same.verdict, 'FAIL');
  assert.match(JSON.stringify(same), /a\/C1/, 'the shared Change is not named');
  assert.match(JSON.stringify(same), /1/); assert.match(JSON.stringify(same), /2/);
  assert.equal(v(p(1, 'kaal/a/x', 'a/C1'), p(2, 'kaal/a/x', 'a/C1')).verdict, 'FAIL', 'the same head and the same Change');
  assert.equal(v(p(1, 'kaal/a/x', 'a/C1'), p(2, 'kaal/c/z', 'a/C1')).verdict, 'FAIL', 'different collectors, a shared Change');
  assert.equal(v(p(1, 'kaal/a/x', 'a/C1'), p(2, 'kaal/a/x', 'a/C2')).verdict, 'PASS', 'one head name is not a shared Change');
  assert.equal(v(p(1, 'h1', 'a/C1'), p(2, 'h2', 'b/C2')).verdict, v(p(1, 'h2', 'a/C1'), p(2, 'h1', 'b/C2')).verdict, 'swapped head names change the verdict');
}

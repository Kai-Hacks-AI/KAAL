// Case release/T1813 tests: release/C207. The delivery map names the sync workflows that replace sync-review.yml. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const release = join(repo, 'engineering/release-management');
export const id = 'release/T1813';
export const tests = ['release/C207'];
export const title = 'the delivery map has no row for sync-review.yml, and its CTL7, CTL8 and CTL9 rows name the two sync sources';
export async function run() {
  const map = JSON.parse(readFileSync(join(release, '05-src/adapter/delivery-map.json'), 'utf8'));
  const entry = 'engineering/release-management/05-src/sync-review/cli.mjs';
  const row = (control) => map.rows.filter((r) => r.control === control);
  assert.ok(!map.rows.some((r) => r.delivered === '.github/workflows/sync-review.yml'), 'a row still names sync-review.yml');
  for (const [control, file] of [['release/CTL7', 'sync-verify-plain.yml'], ['release/CTL8', 'sync-act.yml'], ['release/CTL9', 'sync-act.yml']]) {
    assert.deepEqual(row(control), [{ control, delivered: `.github/workflows/${file}`, entry }], `${control} does not name ${file}`);
    assert.ok(existsSync(join(release, '05-src/wiring/workflows', file)), `${file} has no source`);
  }
  assert.equal(map.rows.length, 9, 'the map has other rows than the seven it had, minus none, plus two');
  assert.deepEqual(map.inventory, ['.github/workflows', '.githooks']);
}

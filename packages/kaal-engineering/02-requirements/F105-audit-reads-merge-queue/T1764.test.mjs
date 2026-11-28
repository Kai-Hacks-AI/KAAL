// Case engineering/T1764 tests: engineering/F105
import assert from 'node:assert/strict';
import { audit, record, filler } from '../F104-audit-reads-what-changed/fixture.mjs';
export const id = 'engineering/T1764';
export const tests = ['engineering/F105'];
export const title = 'a merge-queue record does not excuse a merge that no merged pull request accounts for';
export async function run() {
  const { status, out } = audit({ event: 'push', ref: 'main', commits: 0, answers: (t) => [
    { match: 'activity\\?per_page=100&ref=refs/heads/main&activity_type=pr_merge', body: [record('main', t, 0), ...filler('main', 99)] },
    { match: 'activity\\?per_page=100&ref=refs/heads/main&activity_type=merge_queue_merge', body: [{ ...record('main', t, 0), activity_type: 'merge_queue_merge' }] },
    { match: '/activity', body: [{ ...record('main', t, 0) }] },
    { match: '/pulls', body: [] },
  ] });
  assert.equal(status, 1, `the audit did not fail: ${out}`);
  assert.match(out, /no merged pull request accounts for/);
}

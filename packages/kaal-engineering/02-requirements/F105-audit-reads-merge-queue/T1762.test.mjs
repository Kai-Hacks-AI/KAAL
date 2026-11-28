// Case engineering/T1762 tests: engineering/F105
import assert from 'node:assert/strict';
import { audit, merged, record, filler } from '../F104-audit-reads-what-changed/fixture.mjs';
export const id = 'engineering/T1762';
export const tests = ['engineering/F105'];
export const title = 'a landing the merge queue made on the default branch is read narrowly: at most three calls, no list to its last page';
export async function run() {
  const { calls, status, out } = audit({ event: 'push', ref: 'main', commits: 0, squash: true, answers: (t, s, h) => [
    { match: `commits/${t}/pulls`, body: [merged(1, t, 'main', h, 'kaal/x')] },
    { match: 'activity\\?per_page=100&ref=refs/heads/main&activity_type=pr_merge', body: filler('main', 100) },
    { match: 'activity\\?per_page=100&ref=refs/heads/main&activity_type=merge_queue_merge', body: [{ ...record('main', t, 0), activity_type: 'merge_queue_merge' }] },
    { match: '/activity', body: [] },
  ] });
  assert.ok(calls.length <= 3, `a merge-queue landing made ${calls.length} calls: ${calls.join(' | ')}`);
  assert.ok(!calls.some((c) => /--paginate/.test(c)), `a merge-queue landing read a list to its last page: ${calls.join(' | ')}`);
  assert.ok(!calls.some((c) => /pulls\?state=all/.test(c)), `a merge-queue landing read every pull request: ${calls.join(' | ')}`);
  assert.ok(!/widened:/.test(out), `the audit widened: ${out}`);
  assert.equal(status, 0, `the audit did not pass: ${out}`);
  assert.match(out, /Landing: .*landed into main/, `the Landing verdict is missing: ${out}`);
}

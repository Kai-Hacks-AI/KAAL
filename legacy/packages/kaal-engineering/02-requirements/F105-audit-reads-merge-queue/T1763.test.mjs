// Case engineering/T1763 tests: engineering/F105
import assert from 'node:assert/strict';
import { audit, merged, filler } from '../F104-audit-reads-what-changed/fixture.mjs';
export const id = 'engineering/T1763';
export const tests = ['engineering/F105'];
export const title = 'a commit with no record under either type on full pages makes the audit read everything, never pass on the thin read';
export async function run() {
  const { calls } = audit({ event: 'push', ref: 'main', commits: 0, answers: (t) => [
    { match: `commits/${t}/pulls`, body: [merged(1, t, 'main')] },
    { match: 'activity\\?per_page=100&ref=refs/heads/main&activity_type=pr_merge', body: filler('main', 100) },
    { match: 'activity\\?per_page=100&ref=refs/heads/main&activity_type=merge_queue_merge', body: filler('main', 100) },
    { match: 'pulls\\?state=all', body: [] },
    { match: '/activity', body: [] },
  ] });
  assert.ok(calls.some((c) => /--paginate/.test(c) && /pulls\?state=all/.test(c)), `a commit on neither page was not widened: ${calls.join(' | ')}`);
}

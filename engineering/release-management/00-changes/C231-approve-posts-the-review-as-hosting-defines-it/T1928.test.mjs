// Case release/T1928 tests: release/C231. approve Sync calls Hosting's postReview in the form Hosting defines.
import assert from 'node:assert/strict';
import { world, load } from '../C173-sync-review-off-pull-request-target/fixture.mjs';
export const id = 'release/T1928';
export const tests = ['release/C231'];
export const title = 'approve Sync posts the review with the repository, the number, the review and the options, as Hosting defines postReview, and the answer is approved';
// What Hosting's postReview refuses before it sends anything (app-reviews.ts), kept here so a fake cannot take a form the real one refuses.
const strictPostReview = (posts) => async (repo, number, review, options) => {
  if (typeof options !== 'object' || options === null) throw new Error('the review is invalid: the options are not an object');
  if (typeof repo !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('the review is invalid: the repository is not owner/name');
  if (!Number.isSafeInteger(number) || number < 1) throw new Error('the review is invalid: the pull request number is not a positive whole number');
  if (typeof review !== 'object' || review === null || Array.isArray(review)) throw new Error('the review is invalid: the review is not an object');
  const stray = Reflect.ownKeys(review).find((k) => !['revision', 'event', 'body'].includes(k));
  if (stray !== undefined) throw new Error(`the review is invalid: ${String(stray)} is not part of a review`);
  if (typeof review.revision !== 'string' || !/^[0-9a-f]{40}$/.test(review.revision)) throw new Error('the review is invalid: the revision is not a full lower-case commit id');
  if (review.event !== 'APPROVE') throw new Error('the review is invalid: the event is not APPROVE');
  posts.push({ repo, number, review, options });
};
export async function run() {
  const x = await world();
  try {
    const { approveJudged } = await load('cli.mjs');
    const posts = [];
    const head = 'c'.repeat(40);
    const hosting = { mintToken: async () => ({ g: 1 }), readPullRequestFacts: async () => ({ head: { sha: head }, base: { sha: 'b'.repeat(40) } }), postReview: strictPostReview(posts) };
    x.w.reset();
    const env = x.actEnv({ KAAL_APP_APPROVER_ID: '1', KAAL_APP_APPROVER_KEY: 'k', KAAL_EVENT_NAME: 'workflow_run', KAAL_SYNC_APPROVE: 'on' });
    const code = await approveJudged(env, x.deps({ hosting, judge: () => ({ decision: 'approve', findings: [] }), git: () => ({ status: 0, stdout: 'a'.repeat(40), stderr: '' }) }));
    assert.equal(x.w.outs.approval, 'approved', 'the approval was refused by Hosting\'s own argument checks');
    assert.equal(code, 0);
    assert.equal(posts.length, 1);
    assert.equal(posts[0].repo, env.KAAL_REPO);
    assert.equal(posts[0].number, Number(env.KAAL_PR));
    assert.deepEqual(posts[0].review, { revision: head, event: 'APPROVE' });
    assert.deepEqual(posts[0].options, { grant: { g: 1 } });
  } finally { x.w.done(); }
}

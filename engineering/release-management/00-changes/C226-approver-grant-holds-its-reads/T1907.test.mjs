// Case release/T1907 tests: release/C226. approve Sync mints the Approver grant with every ability the calls it makes with it need.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { world, load } from '../C173-sync-review-off-pull-request-target/fixture.mjs';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1907';
export const tests = ['release/C226'];
export const title = 'approve Sync mints the Approver grant with approve-pull-requests and the three reads Hosting needs for the facts, and nothing the Approver does not declare';
export async function run() {
  const declared = JSON.parse(readFileSync(join(repo, 'packages/kaal-review/13-source/github-apps/approver.json'), 'utf8')).abilities;
  const x = await world();
  try {
    const { approveJudged } = await load('cli.mjs');
    const mints = [];
    const hosting = { mintToken: async (r) => { mints.push(r); return { g: 1 }; }, readPullRequestFacts: async () => ({ head: { sha: 'h'.repeat(40) }, base: { sha: 'b'.repeat(40) } }), postReview: async () => {} };
    x.w.reset();
    const env = x.actEnv({ KAAL_APP_APPROVER_ID: '1', KAAL_APP_APPROVER_KEY: 'k', KAAL_EVENT_NAME: 'workflow_run', KAAL_SYNC_APPROVE: '' });
    await approveJudged(env, x.deps({ hosting, judge: () => ({ decision: 'abstain', findings: [] }), git: () => ({ status: 0, stdout: 'a'.repeat(40), stderr: '' }) }));
    assert.equal(mints.length, 1, 'the grant is minted once');
    const got = [...mints[0].abilities].sort();
    // readPullRequestFacts (Hosting, app-reads.ts FACTS_NEEDS) refuses a grant without these three; the review is posted with the first.
    for (const need of ['approve-pull-requests', 'read-contents', 'read-pull-requests', 'read-checks']) assert.ok(got.includes(need), `the grant lacks ${need}`);
    for (const a of got) assert.ok(declared.includes(a), `${a} is beyond what the Approver declares`);
  } finally { x.w.done(); }
}

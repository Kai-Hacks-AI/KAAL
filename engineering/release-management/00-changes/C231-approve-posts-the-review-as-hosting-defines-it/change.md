# release/C231: approve Sync posts the review as Hosting defines the call

## Reason
The first real approval after the Owner switched `KAAL_SYNC_APPROVE` on (SYNC #3428, run 46486157279, 30 Nov) was refused: `approve Sync: the approval was refused`, with the cause `the review is invalid: the options are not an object`. Review C8 said `approve`; the call that carries it out was wrong. `approveJudged` (`05-src/sync-review/cli.mjs`) called `hosting.postReview({ revision, event }, { grant })`. Hosting defines `postReview(repo, number, review, options)` (`app-reviews.ts`): the repository, the pull request number, then the review, then the options. The call therefore passed the review where the repository goes and the grant where the number goes, and Hosting refused it before sending anything. GitHub refused nothing: no request left the runner. The fixtures of release/C173 and T1683 use a fake `postReview: async (r)` that takes any first argument, so no Case saw it. Same family as release/C225 and release/C226: what is real was never run.

## The contract
- `approveJudged` calls `hosting.postReview(env.KAAL_REPO, Number(env.KAAL_PR), { revision: facts.head.sha, event: 'APPROVE' }, { grant })`. Nothing else changes: the dry run, Review C8's judgment, the `KAAL_SYNC_APPROVE` switch, the grant with four abilities, the post at the head C8 judged.
- release/T1683 (release/C173) keeps every expectation. Its fake `postReview` is given the real positional form and records the review (the third argument), so the final assertion (the review is pinned to the head, `event: 'APPROVE'`) holds unchanged.
- Case release/T1928: a fake Hosting whose `postReview` validates its arguments as Hosting does (repository `owner/name`, a positive whole number, the review object with only `revision` and `event`, a full lower-case revision, options an object with the grant) is called by `approveJudged` and accepts. RED on main: the call is refused with the invalid-options reason and the answer is `refused`.

## Delivery
A source file read from the default branch by `sync act`: no WIRE. It reaches main by the hotfix route, as release/C225 and release/C226 did, because an approve-on SYNC cannot be approved by the App until it lands. Approve stays on; the next SYNC is the real test. Kai approves SYNCs by hand meanwhile.

## Not in this Change
No App permission, variable, credential, ruleset or workflow change. Hosting's `postReview` is not touched.

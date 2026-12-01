# release/C226: approve Sync mints the Approver grant with the reads it uses

## Reason
The first real run of `sync act` after the corrective WIRE of release/C225 (run 46448032629, 30 Nov) failed in `approve Sync`: "the grant does not hold read-contents". The Approver App has the permission. The grant in `approveJudged` (`05-src/sync-review/cli.mjs`) is minted with `abilities: ['approve-pull-requests']` only, and Hosting's `readPullRequestFacts` refuses a grant that lacks `read-contents`, `read-pull-requests` and `read-checks` (`FACTS_NEEDS`, app-reads.ts). The fixtures of release/C173 use a fake Hosting that takes any grant, so none saw it. Same family as release/C225: what is real was never run.

## The contract
- `approveJudged` mints the Approver grant with `approve-pull-requests`, `read-contents`, `read-pull-requests` and `read-checks`: exactly the four abilities `approver.json` declares, so nothing beyond the declaration.
- Nothing else changes: the dry run, the judgment of Review C8, the `KAAL_SYNC_APPROVE` switch and the post at the judged head stay as they are. `sign Sync` mints only `post-checks`, which is all it uses.
- Case release/T1907: the grant minted by `approveJudged` holds the four abilities and none beyond the declaration. RED on main, green with this Change.

## Delivery
A source file read from the default branch by `sync act`: no WIRE. It reaches main by the hotfix route, as release/C225 did, because every SYNC shows a red `sync act` until it lands. Approve stays off; nothing is approved.

## Not in this Change
No App permission, variable, credential, ruleset or workflow change. Hosting's `mintToken` and its checks are not touched.

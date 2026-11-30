# Evidence of check 5, sync workflows (release/C173)

Evidence only; it authorizes nothing. Switching approve on is the Owner's go (given 30 Nov, 18:25 UTC) and a repository variable (`KAAL_SYNC_APPROVE`), set by hand.

Read from the GitHub run history after the corrected workflows were installed (WIRE #3383, merged 2026-11-30T15:12:24Z). A SYNC counts when the verify workflow (`sync-verify-plain.yml`) ended in success on its head and the approve step of `sync-act.yml` ran with `KAAL_SYNC_APPROVE: off` and answered `would-approve` for that pull request and head.

## Dry-run SYNCs counted (5 of 5)

| SYNC | Collector | Head | Verify run | Approve (dry) run | Answer |
| --- | --- | --- | --- | --- | --- |
| #3392 | kaal/change/planned-red | 70f27e40870c704f33d9dc62e53241fbed9d0e2a | 46453229914 | 46453277982 | would-approve |
| #3394 | kaal/controls/tdd | 9286392a44ed50d1369d2f4bbcda381a9f7a17f9 | 46456218639 | 46456264587 | would-approve |
| #3395 | kaal/change/tdd-method | 837d2fc5f48eda4db942b6e4bedf5b1d2cf4b5c9 | 46456873552 | 46456933004 | would-approve |
| #3405 | kaal/controls/soak | ae7cf91415e9da58f2bae352a946ce91b3cdc700 | 46468070171 | 46468121985 | would-approve |
| #3416 | kaal/controls/trusted-steps | 644e3674d5d775c5287980fce61eec25f74133fb | 46480968910 | 46481012064 | would-approve |

## Not counted

| SYNC | Verify run | Why |
| --- | --- | --- |
| #3388 | 46453116510 | verify failed; the pull request was closed unmerged |
| #3411 | 46471137837 | verify failed on a conflict resolved by hand; approve was skipped |
| #3367, #3350, #3335, #3327 | before the corrected install | ran on the earlier workflows |

## What the switch changes

The installed `sync-act.yml` reads the repository variable `KAAL_SYNC_APPROVE` and approves only when it is exactly `on`. The Approver App's grant holds approve-pull-requests, read-checks, read-contents and read-pull-requests (hotfix #3389). The reviewer fallback `KAAL_SYNC_REVIEWER` is still read until backlog item B7 removes it.

# Evidence of check 4, Promotion Source (release/CTL40 origin, release/CTL41 head evidence)

Counts follow release/C153, chapter "Amendment: the evidence before enforcement, per control". Read by script from the job logs of every run of `promotion-source-plain.yml` on a pull request from its WIRE (#2887, on main at 17:39 UTC) until the read at 19:44 UTC, and the old check `Promotion Source` on the same head. The record's `sha` equals the head of the run in every counted row. One distinct revision counts once per control and situation.

## Count at the head of this file

| Entry | Situation | Kind | Required | Counting |
| --- | --- | --- | --- | --- |
| CTL40 origin | PASS (a wire or kaal branch of the repository) | A | 5 | 10 |
| CTL41 head evidence | PASS | A | 5 | 10 |
| CTL40 origin | FAIL (a head that is no kaal, hotfix or wire branch) | P | 3 | 3 |
| CTL41 head evidence | FAIL (a stock head whose required checks are not all green) | P | 3 | 3 |
| All entries | A | 15 | 20 |

## Counting A (PASS, record names the head, old check agrees)

| Branch | Pull request | Revision (head) | Run | Entry | Verdict | Old check |
| --- | --- | --- | --- | --- | --- | --- |
| kaal/testing/mutation-verification | #2935 | fa6be056ba383741710cacfe855e101a2f995798 | 46055857341 | head evidence | PASS | success |
| kaal/testing/mutation-verification | #2935 | fa6be056ba383741710cacfe855e101a2f995798 | 46055857341 | origin | PASS | success |
| kaal/controls/neutral-wording | #2931 | 5823f0f8b6f0c9b8c55d04cba7ccdbee4a865b7b | 46050186991 | head evidence | PASS | success |
| kaal/controls/neutral-wording | #2931 | 5823f0f8b6f0c9b8c55d04cba7ccdbee4a865b7b | 46050186991 | origin | PASS | success |
| kaal/controls/flag-status | #2928 | 26ae9185972215a5441629e807fa23857b28cc96 | 46047652973 | origin | PASS | success |
| kaal/controls/flag-status | #2928 | 26ae9185972215a5441629e807fa23857b28cc96 | 46047652973 | head evidence | PASS | success |
| wire/workflow-names-judge-run | #2914 | 849934306cc657418c42068515b507d21f8f133c | 46043740117 | origin | PASS | success |
| wire/workflow-names-judge-run | #2914 | 849934306cc657418c42068515b507d21f8f133c | 46043740117 | head evidence | PASS | success |
| wire/c153-check4-head-6 | #2917 | 3cadd2af5b62b70987f1345436d4814eb1697303 | 46044615700 | head evidence | PASS | success |
| wire/c153-check4-head-6 | #2917 | 3cadd2af5b62b70987f1345436d4814eb1697303 | 46044615700 | origin | PASS | success |
| wire/c153-check4-head-5 | #2916 | b6e95e9b9882c6a5acc3d49795fa0f42640c3bc8 | 46044611635 | origin | PASS | success |
| wire/c153-check4-head-5 | #2916 | b6e95e9b9882c6a5acc3d49795fa0f42640c3bc8 | 46044611635 | head evidence | PASS | success |
| wire/c153-check4-head-4 | #2915 | 1eabdb96d2bff3213b3b4a107c1cbce55afee8cd | 46044605935 | origin | PASS | success |
| wire/c153-check4-head-4 | #2915 | 1eabdb96d2bff3213b3b4a107c1cbce55afee8cd | 46044605935 | head evidence | PASS | success |
| wire/c153-check4-head-3 | #2913 | 6837295d762ccf2a448dccee304129f6532e1a2a | 46044321937 | origin | PASS | success |
| wire/c153-check4-head-3 | #2913 | 6837295d762ccf2a448dccee304129f6532e1a2a | 46044321937 | head evidence | PASS | success |
| wire/c153-check4-head-2 | #2912 | c6742dbebd8805bdce25633715b84019b80a0607 | 46044315728 | head evidence | PASS | success |
| wire/c153-check4-head-2 | #2912 | c6742dbebd8805bdce25633715b84019b80a0607 | 46044315728 | origin | PASS | success |
| wire/c153-check4-head-1 | #2911 | 2ab802ee5c5a2b505f7c7a5244ae8255bd0e7d5e | 46043650243 | head evidence | PASS | success |
| wire/c153-check4-head-1 | #2911 | 2ab802ee5c5a2b505f7c7a5244ae8255bd0e7d5e | 46043650243 | origin | PASS | success |

## Counting P (provoked, REPORT with the old check failing on the same head)

| Branch | Pull request | Revision (head) | Run | Entry | Verdict | Old check |
| --- | --- | --- | --- | --- | --- | --- |
| kaal/release/ledger-counts | #2923 | 8e69ef50994d66ab0facaecb473fd160950bd307 | 46046370354 | head evidence | REPORT | failure |
| kaal/release/evidence-counts | #2921 | 82bcde03b7d2f0262ae182415f40fe85f8e80390 | 46044912540 | head evidence | REPORT | failure |
| kaal/release/inspector-app | #2920 | 8e6503f47aaee64f8d999fa13da0770101736560 | 46044909514 | head evidence | REPORT | failure |
| probe/c153-check4-origin-3 | #2910 | 78b7d5213cd7d67c969daba92457438953bc2579 | 46043641864 | origin | REPORT | failure |
| probe/c153-check4-origin-2 | #2909 | cf782d23f6e059158bcb68d0a3ba4fc9d738118a | 46043630104 | origin | REPORT | failure |
| probe/c153-check4-origin-1 | #2908 | e5f8cb42d54dc51f186d30a2b358e98f2a21ffc9 | 46043620598 | origin | REPORT | failure |

## Inspected and not counted

| Branch | Pull request | Revision (head) | Run | Entry | Verdict | Old check | Why |
| --- | --- | --- | --- | --- | --- | --- | --- |
| kaal/release/ledger-counts | #2923 | 8e69ef50994d66ab0facaecb473fd160950bd307 | 46046370354 | origin | PASS | failure | disagreement |
| kaal/release/evidence-counts | #2921 | 82bcde03b7d2f0262ae182415f40fe85f8e80390 | 46044912540 | origin | PASS | failure | disagreement |
| kaal/release/inspector-app | #2920 | 8e6503f47aaee64f8d999fa13da0770101736560 | 46044909514 | origin | PASS | failure | disagreement |
| kaal/release/ledger-counts | #2923 | d5758a250a4c342221152f0f0bbae5c65c0de5aa | 46048918304 | origin | PASS | failure | disagreement |
| kaal/release/ledger-counts | #2923 | e15fb77cec19bd3a0f6b23c0f186f0ebb90a1706 | 46046857070 | origin | PASS | failure | disagreement |
| kaal/hosting/judged-revision | #2924 | e6975f1715f2f7651c5af90012cc8acf795534dc | 46046400362 | origin | PASS | failure | disagreement |

The provoked heads for the origin FAIL (#2908 to #2910) are draft pull requests from a probe branch into main. The provoked heads for the head-evidence FAIL are stray stock branches (`kaal/release/*`) whose required checks are not all green at the head. The head-evidence probes #2911 to #2913 and #2915 to #2917 (a wire branch with a failing Change Isolation) passed, because the judge reads the required checks of the head's own ruleset, so they count as A. All probes were never merged and no auto-merge was enabled on them.

## Natural agreements, not counted as P (the head was not provoked)

Heads whose head-evidence entry answered REPORT while the old check failed (they agree), found by reading, not provoked. They are kept apart from P, which stays at the provoked heads above.

| Branch | Pull request | Revision (head) | Run | Entry | Verdict | Old check |
| --- | --- | --- | --- | --- | --- | --- |
| kaal/release/ledger-counts | #2923 | d5758a250a4c342221152f0f0bbae5c65c0de5aa | 46048918304 | head evidence | REPORT | failure |
| kaal/release/ledger-counts | #2923 | e15fb77cec19bd3a0f6b23c0f186f0ebb90a1706 | 46046857070 | head evidence | REPORT | failure |
| kaal/hosting/judged-revision | #2924 | e6975f1715f2f7651c5af90012cc8acf795534dc | 46046400362 | head evidence | REPORT | failure |

## Not applicable (N)

The head-evidence entry answers not-applicable without a record when the origin fails. This is a situation the judge must not decide; it is counted nowhere.

## Uninspected

Runs created after the read at 19:44 UTC. No run of a `merge_group` event is part of this check.

## Open

The count is the CPO's to accept. The old workflow `promotion-source.yml` keeps running at the swap, unrequired, as the detective comparison (release/C153).

## Soak after the swap

Read from GitHub at 2026-11-29T11:35Z by release (release/C216): every run of `promotion-source-plain.yml` created since the swap WIRE #3153 (2026-11-28T20:59Z) whose display title is a PROMOTION. Both entries run in each run (CTL40 origin, CTL41 head evidence, both flags `on`); the aggregator `Promotion Source` is success only when both are. The rows were read by script at that time. They were then re-read by an independent pass through the GitHub API (release/C216, review of #3266): each of the 13 successful runs is `event: pull_request`, `run_attempt: 1`, workflow `.github/workflows/promotion-source-plain.yml`, conclusion `success`, on the revision named, and its three jobs (origin, head evidence, aggregator `Promotion Source`) are all `success`; the 13 revisions are distinct.

Required 5 per check on distinct revisions; counting **13** successful preventive runs on distinct revisions (a successful aggregator needs both entries, so CTL40 and CTL41 each count 13). The "15 required / 20 counted" above is the evidence before enforcement, not this soak.

| Revision | Run | Promotion |
|---|---|---|
| b430eb189ab2e5b07971a8e648b09c901629646b | 46255443741 | PROMOTION: release/C203 ACT: the controls of checks 1 and 2  |
| a73de641c0630bbc3ad3f98d4a94ab6d8e8fd41e | 46255172374 | PROMOTION: release/C207 DO: delivery-map.json delivers sync- |
| b25c8fcf80b6605349dd6cecd71a33eabca5055e | 46254703231 | PROMOTION: release/C207 DO: delivery-map.json delivers sync- |
| bbb5e6a48ff9883a624f91da2b243a117e4cbd87 | 46253404170 | PROMOTION: release/C206 DO: the delivery declaration (A67) l |
| 861827a4a038cd8fe4b5a6c3d173a574f7c5b137 | 46252625468 | PROMOTION: release/C206 DO: the delivery declaration (A67) l |
| 180f73d91395d3553fc6bedfe42630f7e52025c5 | 46246834801 | PROMOTION: release/C196 ACT: the retro of the Dispatcher App |
| 8c5b2c2db908e84813915912344d959dd51a8a34 | 46245906687 | PROMOTION: release/C206 DO: the delivery declaration (A67) l |
| e48ac952193da5e924fe13bf1d32d272dc63d2dc | 46199544107 | PROMOTION: release/C205 ACT: the retro of the check 3 retire |
| 75d78dd61bd5e0b9d41d8c3bf8472b1b28f8f1d0 | 46198293666 | PROMOTION: release/C204 ACT: the retro of the removal-kind C |
| c657a71d7582ac989ed2550a49dcc794a41dae2d | 46197010301 | PROMOTION: release/C173 ACT: sync review runs off pull_reque |
| 1d475f27e9d5ddc90cc503abe4a456189036197c | 46194059516 | PROMOTION: engineering/C48 ACT: the Branching audit of a lan |
| 64b0023053390fd6f16f3f4c777395a1f72cd643 | 46192207659 | PROMOTION: Hosting C212 ACT: the 4L retrospective for the Ap |
| 1fbdf60d0a47ba687d1493f36bdac4fd2a51c175 | 46190913954 | PROMOTION: Hosting C211 ACT: the 4L retrospective for the AP |

## Failures of the soak, reported apart

Nine runs failed. For each of them the API shows the entry `Promotion Source: origin` success, the entry `Promotion Source: head evidence` failure, and so the aggregator failure, and the job log of **every one of the nine** was read (release/C216, review of #3266): each says `Promotion Source: head evidence: FAIL`, then `<collector> is not green at its head: Branching (failure)`. The collectors named are `kaal/release/checks-1-2-declare` (4 runs), `kaal/release/retirement-companions`, `kaal/release/delivery-map-sync`, `kaal/release/dispatcher-app-names`, `kaal/release/check-3-retired` and `kaal/release/wire-removal` (1 each). What is verified is that the preventive entry refused for the one cause it states. Whether the `Branching` failure on each collector head was itself right was not re-judged here. The nine are not counted as successes.

| Revision | Run | Promotion |
|---|---|---|
| d86cee297ecca6d4d60cbc8e93676efd6b425a3b | 46252925075 | PROMOTION: release/C203 ACT: the controls of checks 1 and 2  |
| 69b89ac8a6946bb009bc2cdcf9ad2edb6e3b2a7d | 46252530068 | PROMOTION: release/C203 ACT: the controls of checks 1 and 2  |
| 8cead922c449866e23a4fa08f5ae18ddbf30400d | 46251655704 | PROMOTION: release/C203 ACT: the controls of checks 1 and 2  |
| dc2663549413a3507dccf8f6b6fc14726afa3694 | 46246695997 | PROMOTION: release/C206 DO: the delivery declaration (A67) l |
| 303e82ebe759e5b74cf31c466beb435b83c76f75 | 46246390819 | PROMOTION: release/C203 ACT: the controls of checks 1 and 2  |
| c559e42eabaee020c80963345da7d9db2701b1d5 | 46199282152 | PROMOTION: release/C207 DO: delivery-map.json delivers sync- |
| 4ad7c300deea3345b6362823812f5b501dc46d06 | 46198472218 | PROMOTION: release/C196 ACT: the retro of the Dispatcher App |
| ef4201a259da6397def5d90d7e675832e5504ef2 | 46197095190 | PROMOTION: release/C205 ACT: the retro of the check 3 retire |
| 8019c0a947984b4e153a36cbe4fbf8813183306b | 46197084426 | PROMOTION: release/C204 ACT: the retro of the removal-kind C |

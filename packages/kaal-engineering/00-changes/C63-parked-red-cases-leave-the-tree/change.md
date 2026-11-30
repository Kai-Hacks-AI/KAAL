# C63 change

## What I observed

I ran each of the nine files by hand on a checkout of main (`node --test <file>`, with the workspace packages linked). Observed, not estimated:

| File | Result on main | Why |
| --- | --- | --- |
| change-isolation/attest-target | 3 of 3 pass | the fix it asked for is in |
| change-isolation/review-unreadable | 4 of 4 pass | the claim holds today |
| github/bind-group | 26 of 26 pass | the claim holds today |
| github/sha256-path | 3 of 3 pass | the fix it asked for is in |
| change-isolation/ledger-in-promotion | 17 of 20 pass | T91, T96 and T98 fail; cause not yet traced (the checker is Check 1's, retired by WIRE #3329) |
| change-isolation/merge-group | 8 of 10 pass | T115 reads `.github/workflows/change-isolation.yml`, removed by WIRE #3329 (Check 1); T116 fails on the promotion predicate (cause not traced) |
| github/handler-deferred | 5 of 6 pass | T167 (which workflows name the deferred flag) fails; the workflows it counts changed with Check 1's retirement (inferred) |
| github/activation | file fails to load | reads `change-isolation.yml`, removed |
| github/queue-workflows | file fails to load | reads `merge-group-admission.yml`, which no longer exists |

## Decision for each file

The causes marked "not traced" or "inferred" are for the DO to confirm before it drops anything; the decision does not depend on them, because the Check 1 subject is gone either way.

**None of the nine becomes a planned, known or accepted red Case.** A planned red is work someone will do, a known red is a filed defect, an accepted red is debt on a claim that is still alive. The failing Cases judge Check 1, which Kai retired (WIRE #3329); their claim is gone, not owed, while the passing Cases of the same files that still judge a live subject stay (see 2). Keeping them red as an allowance would carry a dead claim in the baseline. So Engineering needs no control per kind; the ratchet adoption of these nine is that they leave the parked state.

1. **Run (4):** attest-target, review-unreadable, bind-group and sha256-path are green and their claims still hold. They are renamed `.test.mjs` and named by `test:engineering`, so a regression shows. If a file cannot run on one of the three platforms, the DO stops and amends this PLAN (Case discipline) rather than skipping it.
2. **Trim and run (3), amended after the DO's coverage check.** The DO compared the passing titles of ledger-in-promotion, merge-group and handler-deferred with the lane tests and found live claims with no counterpart: T103 to T106 (the canonical entry form and the attestation line, which `attest.mjs` still judges), T108 to T110 (the handler's check, relay and concurrency, whose workflows `change-isolation-review*.yml` still exist), and T112 to T114 and T123 to T127 (the merge-group review, which `merge-group-review.yml` still has). The original rule "drop the whole file" would delete them. Instead the three files are renamed `.test.mjs`, named by `test:engineering`, and only the Cases that fail today are removed from them: T91, T96, T98 (ledger-in-promotion, cause to be traced by the DO), T115, T116 (merge-group: it reads the retired `change-isolation.yml`, and the promotion predicate). T167 is not removed: it also protects the merge group's review from being overridden or weakened by the handler, and those assertions are live, so it stays in handler-deferred trimmed to what the workflows still say: the handler never names `Change Isolation (review)`, is never run for a merge group and writes only the context `Change Isolation`; `merge-group-review.yml` and `change-isolation-review-relay.yml` never name the deferred flag; `merge-group.yml` names it once; and the workflows that name the flag are exactly the pull request judging workflow, the handler and the group's Change Isolation job, where the pull request judging workflow is now `change-isolation-plain.yml` (the successor of the retired `change-isolation.yml`). Each removed Case is listed in `do.md` with the lane test or live claim that covers its subject, or with the fact that the subject is gone; one with a live claim and no counterpart stops the DO for another amendment.
3. **Drop (2):** activation and queue-workflows fail to load today because they read workflows that no longer exist. The DO lists their titles (T158 to T161, T137 to T142) in `do.md`, each against a live workflow if one answers it. A title whose workflow still exists is kept in a `.test.mjs` the same way as in 2 (the DO's coverage check found two such: queue-workflows keeps T137, T138 and T141, and activation keeps T161 and the live half of T160, namely that `merge-group-review.yml` is never deferred and still exports `KAAL_ATTESTED`; the other half of T160 and T158, T159 name workflows that are gone, and the handler's export of `KAAL_ATTESTED` is covered by T162 to T166 in handler-deferred); the file is removed only when every title is shown to be gone. Git history keeps what is removed.

## One new Case

T1954 (F257), RED in this PLAN (`.red.mjs`): no `.red.mjs` file remains under `engineering/change-isolation` or `engineering/github`, and `test:engineering` names each of the seven kept files as a `.test.mjs`. RED today: nine parked files exist and none of the four is named.

## Not here

No workflow, ruleset, WIRE, flag, enforcement switch or retirement. Release's and Hosting's parked Cases are theirs. The `engineering/github` files are Engineering's: they judge Check 1 workflows and the change-isolation scripts, not the Hosting platform. I did not touch `engineering/release-management`.

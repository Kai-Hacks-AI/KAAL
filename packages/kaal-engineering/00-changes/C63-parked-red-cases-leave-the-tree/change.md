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

**None of the nine becomes a planned, known or accepted red Case.** A planned red is work someone will do, a known red is a filed defect, an accepted red is debt on a claim that is still alive. The five red files judge Check 1, which Kai retired (WIRE #3329); their claim is gone, not owed. Keeping them red as an allowance would carry a dead claim in the baseline. So Engineering needs no control per kind; the ratchet adoption of these nine is that they leave the parked state.

1. **Run (4):** attest-target, review-unreadable, bind-group and sha256-path are green and their claims still hold. They are renamed `.test.mjs` and named by `test:engineering`, so a regression shows. If a file cannot run on one of the three platforms, the DO stops and amends this PLAN (Case discipline) rather than skipping it.
2. **Drop (5):** ledger-in-promotion, merge-group, handler-deferred, activation and queue-workflows are removed from the tree; Git history keeps them. Before dropping ledger-in-promotion and handler-deferred, the DO lists in `do.md` the Case titles that pass today and the lane test that already covers each (`check.test.mjs`, `carried-entry.test.mjs`, `attest.test.mjs`, `deferred.test.mjs`); any title with no counterpart is stopped and amended here, not silently dropped.

## One new Case

T1954 (F257), RED in this PLAN (`.red.mjs`): no `.red.mjs` file remains under `engineering/change-isolation` or `engineering/github`, and `test:engineering` names each of the four kept files as a `.test.mjs`. RED today: nine parked files exist and none of the four is named.

## Not here

No workflow, ruleset, WIRE, flag, enforcement switch or retirement. Release's and Hosting's parked Cases are theirs. The `engineering/github` files are Engineering's: they judge Check 1 workflows and the change-isolation scripts, not the Hosting platform. I did not touch `engineering/release-management`.

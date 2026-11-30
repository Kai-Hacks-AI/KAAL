# release/C259: the ratchet Cases follow a baseline that reaches zero (prerequisite of the check 2 WIRE)

## Reason
Found on 30 Nov by building the check 2 WIRE on fresh `main` after release/C229 and the ledger promoted: the WIRE removes `.github/workflows/lineage-synchronization.yml`, shrinks CTL20 from 1 entry to 0 and CTL36 from 3 to 2, one history line each. The real install judge (`wire-judge.mjs`) accepts exactly those five paths. Running every Case file of release-management, change-isolation and github on that tree, one fails: release/T1523 (C134), `CTL20-gate-verify-triggers: history-without-change`. T1523 takes the first entry of each baseline as the one to remove (`const [gone, ...rest] = baseline`), which for an empty baseline is `undefined`, so the Case cannot judge a ratchet that has reached zero. The release/C229 PLAN said T1522 and T1523 "only follow the baseline and history of the WIRE itself"; that is true of T1522 and not of T1523 once CTL20 empties. The red is observed: T1523 on the WIRE tree. A WIRE changes only its declared files and a red Case may not be skipped, so the Case is amended first, here.

## The contract
- release/T1523 (C134): for a ratchet whose baseline holds at least one entry it does exactly what it does today. For a ratchet whose baseline is empty it asserts instead what a ratchet at zero must do (the Cases of release/T2022 below), so the Case is green on both sides of the WIRE and still fails when `judgeProgress` fails. Nothing is removed from what it checks; a branch is added for the zero case.
- release/T2022 (new): `judgeProgress` over a baseline at zero (base `{ baseline: [], history: [<a line ending at 0>] }`): head with no change passes; head with an entry added fails with `baseline-grew`; head with a history line and no change fails with `history-without-change`.
- No source change: `ratchet.mjs`, both baselines and both histories stay as on `main`. No WIRE, ruleset, flag or workflow.

## Equivalent protection
Nothing is weakened. T1523 keeps every assertion for a non-empty baseline. The zero case gains three assertions that nobody checked before: a ratchet at zero cannot grow and cannot get a history line without a shrink.

## Carried Cases
release/T1523 (C134) only, as named. Its expectations for a non-empty baseline do not change. The Cases of release-management, change-isolation and github run before and after; all must pass.

## Cases
- T2022: as above. It passes today (the library already judges zero correctly); the red of this Change is T1523 on the check 2 WIRE tree, recorded here and in the DO, and the DO shows T1523 green on that tree.

## Order
PLAN, DO and ACT into the collector `kaal/release/ratchet-at-zero`, then SYNC and promotion at the CPO's timing. Then the check 2 WIRE from fresh `main`, alone.

## Not in this Change
No WIRE, no baseline or history edit, no change to `ratchet.mjs`, no other Case. The C230 exit at zero (baseline, history, filter) stays C230's DO, after the WIRE.

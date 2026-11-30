# release/C259: a ratchet that reaches zero has ended (prerequisite of the check 2 WIRE)

## Reason
Found on 30 Nov by building the check 2 WIRE on fresh `main` after release/C229 and the ledger promoted: the WIRE removes `.github/workflows/lineage-synchronization.yml`, shrinks CTL20 from 1 entry to 0 and CTL36 from 3 to 2, one history line each. The real install judge (`wire-judge.mjs`) accepts exactly those five paths. Running every Case file of release-management, change-isolation and github on that tree, one fails: release/T1523 (C134), `CTL20-gate-verify-triggers: history-without-change`. T1523 takes the first entry of each baseline as the one to remove (`const [gone, ...rest] = baseline`), which for an empty baseline is `undefined`. The release/C229 PLAN said T1522 and T1523 "only follow the baseline and history of the WIRE itself"; true of T1522, not of T1523 once CTL20 empties. The red is observed: T1523 on the WIRE tree.

Owner direction (30 Nov, CPO handover): a ratchet that cannot go on because no entry is left is the cue to turn it into a pure preventive control, not to teach the ratchet to live at zero. So this Change does not teach the ratchet library anything about zero. A ratchet at zero has ended: Controls' library already says so (an empty baseline that stays empty is judged PASS with `spent: true` and `then: 'preventive'`; confirmed by the Controls thread on 30 Nov). Its remaining life is the retirement step (baseline file removed, history kept, any occurrence fails), which is release/C230's DO right after the WIRE and is judged by `judgeRetirement` (it fails with `retired-early`, `history-removed`, `history-incomplete` or `history-invalid`). An unreadable list stays UNKNOWN, never zero.

## The contract
- release/T1523 (C134) judges each ratchet that still has an entry exactly as today. A ratchet whose baseline is empty is an ended ratchet: the Case does not judge a shrink of it (there is no entry to take) and says so by name in its title and a comment, pointing at the exit of release/C230. That is the only change to it: one skip, for the empty baseline, applied to the ratchets of the loop (CTL20 and CTL36).
- Nothing else: `ratchet.mjs`, both baselines and both histories stay as on `main`. No new Case, no WIRE, ruleset, flag or workflow.

## Equivalent protection
Nothing is weakened. While a baseline holds an entry, T1523 checks everything it checks today; a baseline at zero has nothing left to shrink, and what guards it afterwards is the preventive control it becomes in release/C230 (any occurrence fails). Until that exit lands, the baseline library (`judgeProgress`) still fails growth and a history line without a shrink, as T1120 and T1554 of Controls pin.

## Carried Cases
release/T1523 (C134) only, as named. The Cases of release-management, change-isolation and github run before and after; all must pass.

## Order
PLAN, DO and ACT into the collector `kaal/release/ratchet-at-zero`, then SYNC and promotion at the CPO's timing. Then the check 2 WIRE from fresh `main`, alone, then release/C230's DO (CTL20 becomes preventive).

## Not in this Change
No WIRE, no baseline or history edit, no change to `ratchet.mjs`, no new strategy. The exit at zero is C230's.

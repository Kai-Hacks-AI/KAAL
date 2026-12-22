---
id: CHG78
guid: 1ecb0da5-ee77-44d1-9493-16e3f77d410c
---

# PLAN - a lane's UNKNOWN reaches the aggregate as UNKNOWN, not as FAIL

## Why

The CPO's review of the HOSTS lanes DO (#5270) asks that the aggregate keep UNKNOWN (missing evidence or artifact) apart from FAIL (a demonstrated failure), through the common lane mechanism and not through a HOSTS exception. Both may block progression; they are different findings. This PLAN proposes only: no DO, WIRE, activation, ruleset or variable. #5270 stays open and waits for it.

## From

- Standard item 11 and the helper `derive-verdict.sh` read **one fact per lane: the GitHub job result** (`success`, `failure`, `cancelled`, `skipped`). A lane job exits non-zero for every outcome that is not PASS (the rows' pattern), so a lane that finished UNKNOWN (for instance a published `latest` that does not exist) arrives as `failure`, and the aggregate says FAIL.
- A lane already states its own outcome (item 3, `{row, outcome, ...}`) in its `result` output. The aggregate throws it away.
- The judge checks that the helper receives every lane's `needs.<id>.result`. Nothing asks that a lane's outcome reach the verdict.

## To

1. **The helper reads the lane's outcome as well as its result (GAP1).** A pair is `<lane>=<result>` as today, or `<lane>=<result>/<OUTCOME>` where `<OUTCOME>` is the lane's own outcome (PASS, FAIL, UNKNOWN or ERROR; empty means the lane gave none). The verdict of a binding lane:

| result | outcome | verdict |
| --- | --- | --- |
| success | none or PASS | PASS |
| success | UNKNOWN or ERROR, or any other word | UNKNOWN |
| success | FAIL | FAIL |
| failure | UNKNOWN or ERROR | UNKNOWN (the lane exited non-zero because it is not a PASS; it demonstrated no failure) |
| failure | none, FAIL or PASS | FAIL |
| cancelled | any | FAIL |
| skipped, or anything else | any | UNKNOWN |

   Across lanes nothing else changes: FAIL beats UNKNOWN beats PASS, only binding lanes decide, an empty binding is UNKNOWN, a malformed call is ERROR (exit 3). A pair without an outcome behaves exactly as today, so TC728 and every existing aggregate stay valid.
2. **A lane that exports its outcome must have it passed (GAP2).** Standard item 11 gains the rule, and the judge checks it: where a lane job declares the job output `outcome`, the aggregate's helper call passes it as `<lane>=${{ needs.<id>.result }}/${{ needs.<id>.outputs.outcome }}`. A lane that exports its outcome and an aggregate that drops it is an item 11 FAIL (the verdict would be silently coarser than the evidence). A workflow whose lanes export nothing is judged exactly as before.
3. The lane jobs of a capability export `outcome` from the step that writes its item 3 `result` (HOSTS does so in #5270 once this lands; RELEASES and GUIDES copy the shape).

Nothing about a capability changes here. The Change adds no required check, sets no variable and touches no ruleset.

## Because

UNKNOWN is never FAIL and never PASS (item 5). The evidence for the distinction already exists in the lane's own outcome; the helper is the one place every capability's aggregate decides, so the fix lives there once.

## Test Cases

- [TC787](gaps/GAP1-the-helper-keeps-unknown-apart-from-fail.case.test.ts) verifies [GAP1](gaps/GAP1-the-helper-keeps-unknown-apart-from-fail.md). The real helper runs with fake pairs, the whole table above; TC728 (existing) stays green.
- [TC788](gaps/GAP2-the-judge-asks-for-the-outcome-a-lane-exports.case.test.ts) verifies [GAP2](gaps/GAP2-the-judge-asks-for-the-outcome-a-lane-exports.md). The real judge runs on a small repository root: lanes exporting nothing are accepted as today; lanes exporting `outcome` with an aggregate that passes it are accepted; lanes exporting it with an aggregate that drops it are an item 11 FAIL.

RED on main: TC787 tests 2 to 4 and TC788 tests 8 and 9 (5 of 9). The other four (TC787 tests 1 and 5, TC788 tests 6 and 7) pin behaviour that must not change: a result-only call is as before, and a lane's UNKNOWN is never PASS.

## Order

The collector `kaal/engineering/lane-outcomes` is cut from main. PLAN, then DO (the helper, the judge and the standard; the installed copies are WIREd by a separate PR on the Owner's own go), ACT, promotion. The HOSTS lanes DO (#5270) is adapted afterwards to export and pass the outcome (its own PLAN amendment, because TC771 and TC772 are named there). The Cases that exist today (TC724 judge, TC728 helper) are not changed by this Change.

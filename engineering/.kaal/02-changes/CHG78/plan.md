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

1. **The helper reads the lane's outcome as well as its result, in two explicit forms (GAP1).**
   - **Legacy pair** `<lane>=<result>` (no slash): exactly as today and unchanged: `success` is PASS, `failure` and `cancelled` are FAIL, anything else UNKNOWN. TC728 and every existing aggregate stay valid.
   - **Outcome-aware pair** `<lane>=<result>/<OUTCOME>` (a slash, even with nothing after it): the lane's own outcome must be exactly one of `PASS`, `FAIL`, `UNKNOWN` or `ERROR`. An empty, invalid or differently spelled outcome is **absent evidence**, never an inferred PASS and never a demonstrated FAIL. The verdict of a binding lane:

| result | outcome | verdict |
| --- | --- | --- |
| success | PASS | PASS |
| success | FAIL | FAIL (an established failure is kept) |
| success | UNKNOWN or ERROR | UNKNOWN |
| success | empty or invalid | UNKNOWN (no inferred PASS) |
| failure | FAIL | FAIL |
| failure | UNKNOWN or ERROR | UNKNOWN (the lane exited non-zero because it is not a PASS; it demonstrated no failure) |
| failure | PASS | UNKNOWN (contradictory: a lane cannot both fail and pass) |
| failure | empty or invalid | UNKNOWN (the lane failed without reporting: no demonstrated FAIL) |
| cancelled | FAIL | FAIL (established evidence is kept) |
| cancelled | PASS, UNKNOWN, ERROR, empty or invalid | UNKNOWN (cancelled without evidence is not a failure) |
| skipped, or any other result | any | UNKNOWN (the lane did not run) |

   - **ERROR** is an execution error of the lane, not a verdict about the capability: it is treated as missing evidence, UNKNOWN, and never FAIL or PASS. Exit code 3 of the helper stays reserved for a malformed call.
   - **Across lanes** nothing changes: FAIL beats UNKNOWN beats PASS, only binding lanes decide, an empty binding is UNKNOWN, a malformed call (no lane, no `=`) is ERROR. This also follows item 11's existing rule that a due lane which did not report is UNKNOWN. Neither FAIL nor UNKNOWN permits progression.
2. **A lane that exports its outcome must have it passed (GAP2).** Standard item 11 gains the rule, and the judge checks it: where a lane job declares the job output `outcome`, the aggregate's helper call passes **that lane's own** outcome as `<lane>=${{ needs.<id>.result }}/${{ needs.<id>.outputs.outcome }}`, with `<id>` the same job id in both expressions. A lane that exports its outcome and an aggregate that drops it, or that passes another lane's outcome expression for it, is an item 11 FAIL (the verdict would be coarser than, or different from, the lane's own evidence). A workflow whose lanes export nothing is judged exactly as before.
3. The lane jobs of a capability export `outcome` from the step that writes its item 3 `result` (HOSTS does so in #5270 once this lands; RELEASES and GUIDES copy the shape).

Nothing about a capability changes here. The Change adds no required check, sets no variable and touches no ruleset.

## Because

UNKNOWN is never FAIL and never PASS (item 5). The evidence for the distinction already exists in the lane's own outcome; the helper is the one place every capability's aggregate decides, so the fix lives there once.

## Test Cases

- [TC787](gaps/GAP1-the-helper-keeps-unknown-apart-from-fail.case.test.ts) verifies [GAP1](gaps/GAP1-the-helper-keeps-unknown-apart-from-fail.md). The real helper runs with fake pairs, the whole table above: legacy pairs, outcome-aware pairs with empty, invalid, contradictory and cancelled outputs, ERROR, and FAIL precedence across lanes; TC728 (existing) stays green.
- [TC788](gaps/GAP2-the-judge-asks-for-the-outcome-a-lane-exports.case.test.ts) verifies [GAP2](gaps/GAP2-the-judge-asks-for-the-outcome-a-lane-exports.md). The real judge runs on a small repository root: lanes exporting nothing are accepted as today; lanes exporting `outcome` with an aggregate that passes it are accepted; lanes exporting it with an aggregate that drops it, or that ties a lane to another lane's outcome expression, are an item 11 FAIL.

RED on main: see the Case files; the tests that pin behaviour that must not change (a legacy pair, a lane that exports nothing) are green on main by design.

## Order

The collector `kaal/engineering/lane-outcomes` is cut from main. PLAN, then DO (the helper, the judge and the standard; the installed copies are WIREd by a separate PR on the Owner's own go), ACT, promotion. The HOSTS lanes DO (#5270) is adapted afterwards to export and pass the outcome (its own PLAN amendment, because TC771 and TC772 are named there). The Cases that exist today (TC724 judge, TC728 helper) are not changed by this Change.

Checked before this PLAN: against a throwaway helper and judge (not committed) the nine tests pass; on main five fail and the four that pin unchanged behaviour pass.

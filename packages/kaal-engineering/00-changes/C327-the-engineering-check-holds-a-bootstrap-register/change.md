# C327 change

## The design

1. **A register** `packages/kaal-engineering/test/bootstrap-register.json` (`kaal-engineering/bootstrap-register@1`, `{ entries: [ "<Case id>", ... ] }`) next to `cases.test.mjs`.
2. **Every Case still runs and RED stays RED.** `cases.test.mjs` runs all Cases as today and reports their actual outcome. For a Case named in the register the check accepts the RED only if the Case failed on an assertion (not an error, not a skip, not UNKNOWN) and fails the check if the Case is GREEN (the entry is stale and must leave). A Case not in the register that is RED fails as today.
3. **Only shrinking.** The Cases of this Change pin that the register cannot name anything outside the closed list: T2245, T2246, T2247, T2232, T2233, T2234, T1888. Growing the list takes a PLAN that changes that Case; each entry leaves when its Change's DO turns the Case GREEN. C324's DO builds the lane and clears the register; the register is deleted with it.
4. **Authorization.** An entry is accepted only while its Change is open (no `act.md`) and its folder holds the Case; the PLAN authorization fact stays the lane's business (C324).
5. **No wiring.** No workflow, flag or ruleset changes and no check switch; the required check keeps its name and its job.

## What this Change pins

- T2265 (provisional id, to be confirmed by Core): the register must exist, hold only entries of the closed list, and the check treats a listed RED as held and a listed GREEN as stale. The Case is parked as `T2265.red.mjs` because the register does not exist yet: this is the only new parked file of the bootstrap and the DO converts it to `.test.mjs` with the first registered entry. If the Owner prefers no parked file at all, the alternative is the stacked sequence in C324.

## Tension to decide (the Owner's)

A register that makes the check accept named RED Cases is a bounded form of the "expected RED" handling that ART forbids as a permanent state. It is acceptable only as a shrinking bootstrap. The cost of refusing it: C320 and C321 (gating Core C51) wait behind C324's DO and Controls' ART judges (C323 DO).

## Not in this Change

The lane, the check switch, any workflow, flag or ruleset change, any new entry beyond the closed list, Controls' judges.

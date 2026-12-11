# DO - GUIDES CHG18, RH1's UNKNOWN is "not run under this definition"

The DO is on the CHG18 PLAN (#4885). It changes no product code, runs no eval, chooses no evaluator and wires nothing.

## What changed

- **REQ15** states the UNKNOWN as the PLAN says: a definition that has not been run is UNKNOWN, never PASS and never FAIL, either because no run exists (`RUN_MISSING`) or because the latest run was made under another definition or before runs carried theirs (`RUN_DEFINITION_CHANGED`). It names run 261210-01 as such a run. Its last sentence no longer points at a change Case; TC64 is its permanent Test Case.
- **TC64**: its first test never accepts FAIL, accepts UNKNOWN only with the codes `RUN_MISSING` or `RUN_DEFINITION_CHANGED`, and PASS only with no diagnostics at all (once a run under the current definition exists), so it keeps working when the four-arm run lands. Its second test (the marker names the subject, both digests pinned, at least two arms and three tasks, no evaluator or model named) is unchanged.
- **TC63 is retired** (`02-changes/CHG18/retired.md`, guid kept): its file `02-changes/CHG16/gaps/GAP1-no-guides-eval.case.test.ts` is removed. What it checked is in TC64 (RH1's files and conformance through `verify eval`, the subject, the pinned artifact, no evaluator or model). The CHG16 PLAN and gap record stay as history.
- **TC71** (GAP1) was merged with the PLAN and is GREEN existing behaviour; it is not changed.

## Verified

TC64 and TC71 are GREEN on this head; TC63 is gone. `verify eval RH1` reads UNKNOWN `RUN_DEFINITION_CHANGED` only, as REQ15 now says.

# DO - GUIDES CHG20, retire TC71

The DO is on the CHG20 PLAN (#4915). It changes no product code, runs no eval, chooses no evaluator and wires nothing.

## What changed

- **TC71 is retired** (`02-changes/CHG20/retired.md`, guid kept): its file `02-changes/CHG18/gaps/GAP1-eval-unknown-reads-run-missing-only.case.test.ts` is removed. It was RED on main since run 261211-01 (#4889) made `verify eval RH1` read PASS, as intended; the Case expected UNKNOWN. What it proved stays in the permanent TC64 (UNKNOWN with only `RUN_MISSING` or `RUN_DEFINITION_CHANGED`, or PASS with no diagnostics) and TC66 (a pre-standard latest run reads UNKNOWN `RUN_DEFINITION_CHANGED`, never FAIL). The CHG18 PLAN and gap record stay as history.
- Nothing else is changed: no Case is added or edited.

## Verified

TC64 and TC66 are GREEN on this head; TC71's file is gone.

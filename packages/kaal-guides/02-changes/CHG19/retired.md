# Retired change Case of CHG18

Retired by CHG19. CHG18 is closed (ACT #4887) and on main. Its one gap Case, TC71, states that `verify eval RH1` reads UNKNOWN because only a run under the definition is missing. That was true until run 261211-01 (BASS, #4889) reached main: RH1 now has a run under its current definition, so it reads PASS and TC71's first test is RED on main (verified: expected UNKNOWN, actual PASS). The Case was time-bound by its own wording, and the state it described has moved on as intended. A change Case dies with its Change.

Nothing it proved is lost: that RH1 reads UNKNOWN until a run under the definition exists, and PASS once one does, is in the permanent TC64 (UNKNOWN with only `RUN_MISSING` or `RUN_DEFINITION_CHANGED`, or PASS with no diagnostics). That a latest run that predates the standard reads UNKNOWN `RUN_DEFINITION_CHANGED`, never FAIL, is in TC66 (CHG17 GAP2).

| Case | Case guid | Gap | What it checked |
|---|---|---|---|
| TC71 | `12e248e5-1dcf-495b-a056-23e6be76620f` | CHG18 GAP1 | RH1 reads UNKNOWN with only a missing run, and a pre-standard latest run reads UNKNOWN `RUN_DEFINITION_CHANGED` |

The DO removes `02-changes/CHG18/gaps/GAP1-eval-unknown-reads-run-missing-only.case.test.ts`. The CHG18 PLAN and the gap record stay as history. Recover the Case with `git show <commit before the DO>:packages/kaal-guides/02-changes/CHG18/gaps/GAP1-eval-unknown-reads-run-missing-only.case.test.ts`.

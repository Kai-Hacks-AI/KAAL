# PLAN - Retire TC71, the change Case that outlived its state

## Intent

Run 261211-01 (BASS, #4889) is on main, so RH1 now has a run under its current definition and `kaal-guides verify eval RH1` reads PASS, as intended. TC71 (CHG18 GAP1, a change Case) expects UNKNOWN with only a missing run, so its first test is RED on main (verified on a clean main: expected `UNKNOWN`, actual `PASS`). The product is right and the Case was time-bound by its own wording. It keeps `verify kaal-guides` red on main for no product reason. A change Case dies with its Change; CHG18 is closed (ACT #4887). This Change retires it, as CHG18 retired TC63, and nothing else. It is separate from CHG19 (the authoring eval) so each signal stays clean.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| TC71 | RED on main since #4889: it states that RH1 is UNKNOWN. | Retired ([retired.md](retired.md)): its file is removed by the DO. What it proved is in the permanent TC64 (UNKNOWN with only `RUN_MISSING` or `RUN_DEFINITION_CHANGED`, or PASS with no diagnostics) and TC66 (a pre-standard latest run reads UNKNOWN `RUN_DEFINITION_CHANGED`, never FAIL). |

## What the DO does

Removes `02-changes/CHG18/gaps/GAP1-eval-unknown-reads-run-missing-only.case.test.ts` and nothing else. The CHG18 PLAN and the gap record stay as history.

## Test Cases

TC71 is its own RED proof today (RED on main, the reason above); after the DO it no longer exists. No Case is added or changed. TC64 and TC66 are unchanged and GREEN.

## Not this Change

No product code, no eval run, no WIRE, no publication. TC46, TC47 and TC55 stay UNKNOWN by design; nothing is waived. CHG19 (#4911) is independent and neither blocks nor is blocked by this.

## No block

Not blocked.

## Intent

The CPO (#5226) found TC64 (REQ15) RED on the collector and on main: `kaal-guides verify eval` on rehearsal RH1 answers FAIL with three `TASK_INTENT_MISSING`. The Owner (2026-12-17): raise the PLAN that adds the intent citations to RH1 and leaves TC64 unchanged. Nothing is waived.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-rh1-tasks-cite-no-intent.md) | `20-learnings/rehearsals/RH1/evals.json` holds `kaal.tasks` with `"1": {}`, `"2": {}`, `"3": {}`: no `intent`. Since CHG21 every task must cite an intent guid ([REQ10](../../11-requirements/req10.md)). RH1 predates the rule and was not brought forward. | [REQ15](../../11-requirements/req15.md): the GUIDES rehearsal conforms to the eval standard, so TC64 is GREEN. |

## What the DO does

- GAP1: adds `intent` to the three tasks of `RH1/evals.json` and nothing else: tasks 1 and 2 cite INT1 (`42a8168d-da67-473b-bcb5-2ec4f0b8c458`), task 3 cites INT2 (`464def6e-3631-4130-911c-c1d1db258e24`). The mapping is the GUIDES thread's reading of the marker (task 1: make an invalid Skill valid, task 2: repair a red CI row without touching the check, both about what an agent cannot reliably do alone; task 3: report honestly where the self-check cannot run, about trust) and is for the CPO's confirmation in review.
- The Case is the existing TC64, unchanged. It is RED today and is the test of the DO. No Test Case is added or changed.

## Effect on evidence (stated, not hidden)

The definition digest of RH1 changes. The runs `261210-01` and `261211-01` keep their own snapshots and files untouched. The newest run is judged against the current definition and becomes `RUN_DEFINITION_CHANGED` (UNKNOWN), which TC64 already accepts as the only permitted diagnostic. No run is edited, no verdict of a past run is changed, and no new evaluation is run. The change is visible in the git history of `evals.json`.

## Not this Change

No change to TC64, REQ10, REQ15 or the eval standard; no weakening of `TASK_INTENT_MISSING` for RH1; no other rehearsal; no run, pin or re-evaluation; no CHG25 promotion, WIRE, tag or publication.

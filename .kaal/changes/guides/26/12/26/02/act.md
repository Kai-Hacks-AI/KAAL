# ACT - GUIDES CHG28, the tasks of RH1 cite their intent (REQ10)

This closes CHG28 (PLAN [#5260](https://github.com/Kai-Hacks-AI/KAAL/pull/5260) with amendments [#5262](https://github.com/Kai-Hacks-AI/KAAL/pull/5262) and the CPO-approved amendment 2; DO [#5267](https://github.com/Kai-Hacks-AI/KAAL/pull/5267)). It ran no evaluation, pin, release step, tag or publication, and it re-judged no run.

## Liked

- The DO changed only what the CPO confirmed: `intent` on tasks 1 and 2 (INT1) and task 3 (INT2) in `RH1/evals.json`. TC64 was not touched and nothing was waived.
- The mapping was put in front of the CPO as a question, and the CPO's ruling held: citing INT3 on task 3 would have been misleading coverage.
- The effect on evidence was stated before the DO: the RH1 definition digest changed, the runs `261210-01` and `261211-01` keep their snapshots, and the newest run became `RUN_DEFINITION_CHANGED` (UNKNOWN), which TC64 accepts.

## Learned

1. **A PLAN that adds citations must check coverage of every intent, not only the missing citations.** The first PLAN cleared three `TASK_INTENT_MISSING` and missed that INT3 was exercised by no task; it was found at the start of the DO, which is the cost of not running the whole verdict when writing the PLAN.
2. **A citation is not coverage of an intent about improvement.** The CPO's ruling led to REQ24 (CHG29): INT3 is covered only by a declared contrast and a recorded measurement.
3. **A Change that is correct and partial leaves its Case RED.** TC64 stayed RED after this DO and stays RED after CHG29's DO, for stated reasons; the ACT records the reason and does not hide it.

## Lacked

| Observation | Outcome | Evidence still needed |
|---|---|---|
| TC64 (REQ15) GREEN | RED on purpose: RH1 is UNKNOWN [`RUN_DEFINITION_CHANGED`, `INTENT_UNEVIDENCED`] | a run of RH1 task 4 that records the INT3 contrast (CHG29), under its own approval; the Owner has authorised only the proposal |
| Intent coverage by a measured task | declared (task 4, CHG29), not measured | that run |
| A re-evaluation of RH1 under the new definition | not run | the Owner's go, evaluator and budget (proposal prepared) |

## Longed For

The RH1 run, so that TC64 can go GREEN with INT3 evidenced. After it, the collector can be promoted.

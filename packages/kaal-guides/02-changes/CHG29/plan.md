## Intent

The CPO (#5262, 2026-12-17): TC64 keeps its scope; task 3 of RH1 does not demonstrate INT3; "create a separate Change that genuinely exercises INT3", with measurable evidence of guidance-driven improvement, and no intent coverage claimed through citations without supporting evidence. INT3: "Because we cannot assume that providing guidance improves agent performance." Evidence preserved untouched: RH1 to RH3 and their runs. CHG28 (the citations for tasks 1 to 3) is separate and unchanged here.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-int3-covered-by-citation.md) | A cited intent counts as exercised (`INTENT_UNCOVERED` lifts). RH1 has no task that measures a contrast between arms. | [REQ24](../../11-requirements/req24.md): INT3 is covered only by a declared contrast and a recorded measurement. |

## What the DO does (nothing starts before approval)

1. Instrument: for a task citing INT3, `verify eval` requires `kaal.tasks.<id>.contrast`, naming the arms contrasted (at least Bare and one guided arm) and the outcome measure (a count of passed assertions of this task, as the benchmark already records per arm). A missing declaration is UNKNOWN `INTENT_UNEVIDENCED` for INT3, a run that does not record the per-arm measurement for that task is UNKNOWN too. A cited INT3 with no contrast therefore does not lift `INTENT_UNCOVERED`. No result of the contrast (gain, none, loss) is ever a FAIL.
2. Case TC95 (verifies REQ24): isolated fixtures of an eval whose task cites INT3 (a) with no contrast: UNKNOWN `INTENT_UNEVIDENCED`; (b) with a contrast but a run missing the per-arm measurement: UNKNOWN; (c) with both: INT3 covered; (d) the same eval with a no-gain and a loss result still covered and PASS on this rule. RED today because the rule does not exist.
3. RH1 definition: a task 4 whose outcome can only be met with guidance (something the model cannot know from its own knowledge but the Skill or script states), citing INT3, with the contrast declared (Bare against the Skill and Script arms). Its prompt and assertions are written in the DO; its first run is a separate evaluation, not this Change (no run, evaluator or pin here). Until a run records the contrast, INT3 stays UNKNOWN, which TC64 does not accept: TC64 is not amended and stays RED until that run exists and its Case runs under its own approval.

## Stated limits

- No claim of improvement is made by this Change; it makes the claim checkable. The instrument records and compares, it never declares a gain.
- Adding task 4 changes the RH1 definition digest; existing runs keep their snapshots.
- Whether a deterministic task can show guidance-driven improvement without a run is open; that is why the run is separate.

## Not this Change

No change to TC64 or the CHG28 citations, no run, evaluator, pin or re-evaluation, no CHG25 promotion, WIRE, tag or publication, no edit of any RH1 to RH3 evidence.

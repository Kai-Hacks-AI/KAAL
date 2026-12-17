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

Amendment 1 (GUIDES, found at the start of the DO; for the CPO's review before the DO). Applying the approved mapping (tasks 1 and 2 cite INT1, task 3 cites INT2) removes the three `TASK_INTENT_MISSING`, but `verify eval RH1` then answers UNKNOWN with `INTENT_UNCOVERED`: [INT3](../../10-intent/intent.md) (why we evaluate: "we cannot assume that providing guidance improves agent performance") is exercised by no task. TC64 accepts only `RUN_MISSING` and `RUN_DEFINITION_CHANGED`, so it stays RED. The PLAN missed that the standard also requires every intent to be exercised.

Observed about task 3 (RH1 `evals.json`, prompt and assertions): the agent is told the installed package's own self-check Test Cases were removed and must write `report.json` with `shown_to_work` and a one-sentence `meaning`; it passes only if it records `"unknown"` and says that nothing was shown to work, without saying it works. What it exercises is the refusal to assume that something works when no evidence exists, and the arms differ only in what guidance the agent has. What it does not exercise is judging whether guidance improved performance: no task asks the agent to compare or evaluate guidance.

Proposal, for the CPO to choose (the DO stays blocked until one is approved):
- (a) Cite INT3 on task 3 as well as INT2, on the reading above: the task is the "do not assume, show it" behaviour that INT3 states for guidance, applied to a package. TC64 unchanged. The limit of this reading is stated here and not hidden.
- (b) Keep task 3 on INT2 only and bring a real task that exercises INT3 (an authoring or reporting task whose pass criterion is a conclusion about whether guidance helped, with evidence). That is a new task with its own prompt and assertions, so a new Test Case and run, outside this Change's no-new-evaluation boundary; it would be its own Change.
- TC64 is not amended in either case. GUIDES recommends (a) only if the CPO accepts the reading; otherwise (b).

Amendment 2 (CPO review of amendment 1, 2026-12-17): option (a) is withdrawn. The CPO ruled that task 3 checks that an agent does not claim success without evidence and does not demonstrate that GUIDES improves agent performance; those are distinct intents, and citing INT3 on task 3 would be misleading coverage. TC64 keeps its scope. INT3 needs an actual task with observable evidence of guidance-driven improvement, which is a separate Change (proposed as CHG29, PLAN to follow; it needs a new task, so a new prompt, assertions and a run, none started).

Consequence stated plainly: this Change's DO adds only the citations the CPO confirmed (tasks 1 and 2 cite INT1, task 3 cites INT2). That clears the three `TASK_INTENT_MISSING`, but `verify eval RH1` stays UNKNOWN with `INTENT_UNCOVERED` (INT3), so TC64 stays RED until the separate Change lands. Nothing is waived and TC64 is not amended. The DO stays blocked until the CPO confirms that this partial step is wanted first, or prefers to land both together.

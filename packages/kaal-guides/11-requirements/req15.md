---
id: REQ15
guid: fff9eb17-727a-45d6-bf94-4ed2ba48e8fd
---

# REQ15 - GUIDES keeps an eval of its own packed artifact

GUIDES evaluates what it publishes. The package keeps one rehearsal of its own packed artifact, `@kaihacksai/kaal-guides`, in the place the package layout gives rehearsals (`20-learnings/rehearsals/RH1/`), as the eval standard ([REQ10](req10.md)) states: `evals.json` and the marker `RH1.md`. The marker names the subject, `@kaihacksai/kaal-guides`. The definition pins the digests of the packed artifact that is evaluated, and every task is piloted before the definition is merged. It tests what the package is for, an agent that has only the installed package (no KAAL repository) judging a Skill, reading a failing row's answer and reading `verify self`, in the four arms of the eval standard ([REQ10](req10.md)): `bare`, `agents`, `skill` and `script`, each saying what it gives the agent for GUIDES and what the step could show. Its tasks measure one outcome in every arm: a prompt or assertion never requires that a `kaal-guides` command was run, which does not exist at the first three arms. It names no model, no runtime and no evaluator.

A definition that has not been run is UNKNOWN to `kaal-guides verify eval`, never PASS and never FAIL: either no run exists (`RUN_MISSING`), or the latest run was made under another definition, or before runs carried theirs (`RUN_DEFINITION_CHANGED`, the current definition has not been run: [REQ10](req10.md)). Run 261210-01, made before the standard, is such a run, so RH1 reads UNKNOWN `RUN_DEFINITION_CHANGED` until a run under the current definition exists. The run is made by the evaluator the Owner chooses, in its own results PR that touches only `runs/<id>/`, and is reviewed by the package thread and the CPO before the package's ACT. Whether a run is enough to publish is a release gate, not this requirement: it binds the run's pinned digest to the packed artifact the release states.

GUIDES states its own intent in `10-intent/intent.md`, each intent with an `id` and a `guid` of its own. The folder is not in `files` of `package.json`, so it never ships: it is the input from which the tasks of GUIDES' eval are derived ([REQ10](req10.md); [TC79](../02-changes/CHG21/gaps/GAP7-guides-has-intent.case.test.ts)). Because the eval standard requires every task to cite an intent, the definition of RH1, written before that rule, is FAIL `TASK_INTENT_MISSING` until RH2 replaces it.

[TC64](test-cases/TC64-guides-eval.test.ts) is its permanent Test Case.

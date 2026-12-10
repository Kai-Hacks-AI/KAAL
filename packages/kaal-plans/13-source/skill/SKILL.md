---
name: kaal-plans
description: Write the planning content of a Change (gaps and prerequisites) and check whether the plan is ready to go.
---

# KAAL PLANS

Read [references/plan.md](references/plan.md) first. It states what a gap and a prerequisite say and what they leave out.

To write a plan:

1. Write one gap for each difference between the current state and a target. Give it `targets: [guid, ...]` and its own change Case that verifies the gap by guid.
2. Write one prerequisite for each need on a role outside the plan: **Need:** and **From:** only. No solution, owner, status or evidence.
3. Put a Case beside every target it verifies, in one context, in your own package, and test only through the public interface.

To judge a plan, have the consumer's Observer run the Cases and write its report (`cases`, `execution` per Case and `complete`), then run:

```sh
kaal-plans ready <change-dir> --results <results.json> [--json]
```

A GREEN or RED counts only with execution `succeeded` and `complete: true`; a missing or failed fact is UNKNOWN. Cases are found as `.test.ts`, `.test.mjs` or `.test.js`. Exit 0 is ready, 1 is not ready (a RED or UNKNOWN block, a malformed plan, or a plan with nothing to judge), 2 the tool failed. Report the verdict and its reasons as shown. The command writes no status.

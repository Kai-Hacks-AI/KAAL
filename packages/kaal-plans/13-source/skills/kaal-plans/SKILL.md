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
kaal-plans ready <change-dir> --results <results.json>
kaal-plans verify <plan.md>
kaal-plans verify self
kaal-plans verify standard <template>
```

A GREEN or RED counts only with execution `succeeded` and `complete: true`; a missing or failed fact is UNKNOWN. Cases are found as `.test.ts`, `.test.mjs` or `.test.js`. The last line of its output is one `kaal-shares/result@1` (read `kaal-shares help` for the contract and the exit codes); the readiness report, with the verdict and each block's outcome, is its `detail.report`. `PASS` is ready, `FAIL` a malformed plan or a RED block, `UNKNOWN` a block whose evidence is missing or a plan with nothing to judge, `ERROR` wrong usage or an unreadable input. Report the verdict and its reasons as shown. The command writes no status. `verify` judges one plan file on its own, with no Change beside it: `kind: plan`, an `id` and a `guid` of its own, the `id` not a Change's, and no `status` or `release`. It judges structure and never readiness; `PASS` is well formed, `FAIL` names each finding, `ERROR` wrong usage or an unreadable file. `verify self` runs the self-check Cases the Skill ships in `cases/` and is `PASS` only when every expected Case ran and passed (`FAIL` a Case failed, `UNKNOWN` a Case is missing or did not run). `verify standard <template>` is `UNKNOWN` with `NO_VERIFIER` until PLANS defines a standard plan.

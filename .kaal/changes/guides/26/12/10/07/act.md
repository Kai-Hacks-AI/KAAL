# ACT - GUIDES CHG16, the eval definition of GUIDES' own packed artifact

This retrospective closes CHG16 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4765](https://github.com/Kai-Hacks-AI/KAAL/pull/4765) and the DO [#4779](https://github.com/Kai-Hacks-AI/KAAL/pull/4779), on the own-eval collector. It closes the definition and its pilot, not the eval. Nothing is run, wired or published.

## Liked

The eval standard did the work it was written for: `verify eval` judged the new definition structurally, found only the missing run, and the three tasks, two arms and pilot came out of the standard's own checks. Piloting through a real Pick and Pack tarball made the fixtures and the scorer honest.

## Learned

A scorer that runs the agent's own installation can be fooled by the agent. The CPO's review turned the scorer into one that checks the tarball against the pinned digest, installs it into a folder of its own, applies the task's setup there, and reads only the files a task asks the agent to leave. The negative pilot (a rewritten command, a replaced check, a false report) is what shows it. A pilot also found that a copied `node_modules` symlinks back to its source unless the copy keeps the links as they are. A definition can only pin the artifact it is piloted on, and `verify self` was not on main when it was written, so its digests belong to a pilot artifact.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| An agent given only the installed package can do the three tasks | unproven | a run by the evaluator the Owner chooses, in the open eval DO on `eval/guides`, reviewed by the package thread and the CPO |
| The digests pin the packed rc.0 artifact | not yet | re-pin to the rc.0 artifact (published SHARES, `verify self`, CHG11 and CHG13 on main) in the evaluator's PR; the rc.0 release Test Case (CHG15) compares it with the packed artifact |
| The scorer behaves on a run's real output | unproven | the first run's grading |

## Longed For

The Owner's choice of evaluator and go to run; promotion of this collector; the rc.0 release record (CHG15).

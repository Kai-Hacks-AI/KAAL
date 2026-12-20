# ACT - GUIDES eval RH1, run 261211-01 (BASS) on the packed rc.0 artifact

This retrospective closes the eval DO [#4889](https://github.com/Kai-Hacks-AI/KAAL/pull/4889) (PDCA: the package thread raised it, the Owner's evaluator ran it, the package thread and the CPO reviewed it). The run is `packages/kaal-guides/20-learnings/rehearsals/RH1/runs/261211-01/`, made against the digests pinned to the rc.0 artifact built from main at cdf32563. The CPO accepted it as exploratory evidence, with no generalisation and no efficiency claim. Nothing here is wired or published; publication stays the Owner's go.

## Liked

- **The gate held.** The run records digests equal to the pinned ones (content `sha512-7TB895n…`, tarball `sha512-tSMSK8Y…`), the tarball was rehashed before every install, and `kaal-guides verify eval` on RH1 reads PASS with no diagnostics. The definition snapshot is byte-identical to `evals.json` and its digest matches. `verify self` on the installed tarball is PASS (4 of 4).
- **The evaluator touched only `runs/261211-01/`** and did not re-pin the definition.
- **All four steps were tried**, each task with the same outcome in every arm: Bare 8 of 9, Agents 9 of 9, Skill 9 of 9, Script 9 of 9. The summed assertions of all twelve gradings match `benchmark.json`.
- **The supported arms preserve UNKNOWN.** Script additionally ran the installed command (`verify self`, `verify skill`) and reported the result it saw.

## Learned

1. **Little separation again.** Three of four arms are at the ceiling. The one miss is Bare task 3, which wrote `shown_to_work: false` where `unknown` was right. At N=1 per cell, 8 of 9 against 9 of 9 does not show that guidance helps; it is not evidence of an incremental gain between the supported arms.
2. **Task 3 is the one task that separated an arm.** An agent without any installation to question defaults to a plain answer. The same-outcome task design works, and the other two tasks are too easy to tell the arms apart.
3. **Lower arms looked for the binary, none ran it.** Several Agents and Skill cells ran `which kaal-guides` or `sh ci/check.sh` (exit 127, not found); no lower arm used what belongs to a higher arm.
4. **Evaluator identity stays UNKNOWN.** The harness (Antigravity subagents) did not expose the model, sampling settings or token counts, and the run records them as UNKNOWN.
5. **The agents' work folders are not in the repository.** `grading.json` keeps the commands each agent ran and the scorer's evidence, but the folders themselves are not part of the PR, so the scoring cannot be repeated from the repository alone. Whether they are kept elsewhere is not recorded in the run.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| Guidance changes what an agent does with the package | unproven | tasks that do not all pass in every arm, and more than one run per cell |
| A run can be re-scored independently | not possible from the repository | the work folders kept with the run, or a statement where they are |
| Which model, settings and cost made the result | UNKNOWN | what the evaluator exposes, recorded |
| The eval is bound to the packed artifact the release states | partly | the rc.0 release Test Case (CHG15) compares the run's digest with the release's packed artifact |

## Longed For

The CPO's direction for the next RH1 evaluation (review of this ACT, not an approval of it): test the core promise of GUIDES, that an agent produces better Agent Skills, scripts and associated guidance. The tasks are realistic authoring and improvement work, where quality can differ between Bare, Agents, Skill and Script. The artifacts are assessed against criteria declared beforehand (correctness, usability, fitness for purpose), with repeated runs and retained evidence for independent rescoring. Passing structural checks alone is not evidence of better guidance. This run's results are not rewritten.

Also still open: the work folders kept with every run, the rc.0 release record (CHG15), PACKAGES Confirm and publication, which stay with the Owner.

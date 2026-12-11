# ACT - GUIDES eval RH1, run 261210-01 on the packed rc.0 artifact

This retrospective closes the eval DO [#4810](https://github.com/Kai-Hacks-AI/KAAL/pull/4810) (PDCA: the package thread raised it, the Owner's evaluator ran it, the package thread and the CPO reviewed it). The run is `packages/kaal-guides/20-learnings/rehearsals/RH1/runs/261210-01/`, made against the digests pinned to the rc.0 artifact built from main at 0a024fa0. The CPO approved it as an **exploratory evaluation record, not evidence of guidance effectiveness**. Nothing here is wired or published, and publication stays blocked by PACKAGES Confirm and the Owner's go.

## Liked

The gate held. The run records digests that equal the pinned ones (content `sha512-fJ4VkLj…`, tarball `sha512-QmNLFfo…`), and `kaal-guides verify eval` on RH1 reads PASS with no diagnostics. The scorer installed the pinned tarball into its own folder, so no cell could pass by changing its own installation. `verify self` on the installed tarball is PASS (4 of 4). The evaluator touched only `runs/261210-01/`.

## Learned

Both arms scored 9 of 9 and the run cannot say whether the guidance helps. Four findings, the first three from the CPO and the fourth from the Owner:

1. **No retained work folders.** Only grading and timing files were kept, so no cell can be re-scored independently; the scorer's result is taken from the evaluator's own run. A run should keep what each agent left.
2. **Ceiling effect, no task discrimination.** Every cell passed, in about 40 seconds. At N=1 the tasks do not separate the arms, so the pass counts say nothing about the Skill's guidance.
3. **Model identity, sampling settings and token counts are UNKNOWN.** The harness did not expose them, and the run records them as UNKNOWN, as the standard asks. The run is neither reproducible nor comparable on that basis.
4. **The arms were not the four steps.** Arm A was the installed package with its binaries plus `AGENTS.md`; arm B added the Skill. Both were already at the Script step, so Bare, Agents and Skill were never tried. The Owner's standard is a four-step escalation on every eval: Bare (the prompt), Agents (`AGENTS.md` in the right place), Skill (a Skill without its binaries) and Script (with the binaries and libraries). Run 261210-01 stays as it is, as the record of a pre-escalation run.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| Guidance changes what an agent does with the package | unproven | a four-arm run (Bare, Agents, Skill, Script) with tasks that do not all pass in every arm |
| A run can be re-scored independently | not possible | the agents' work folders kept with the run |
| Which model, settings and cost made the result | UNKNOWN | what the evaluator exposes, recorded |
| The eval is bound to the packed artifact the release states | partly | the rc.0 release Test Case (CHG15) compares the run's digest with the release's packed artifact |

## Longed For

CHG17, the four-arm eval standard ([#4824](https://github.com/Kai-Hacks-AI/KAAL/pull/4824)) with its DO, then a four-arm RH1 run by the evaluator the Owner chooses, under the Owner's go, with harder tasks and the work folders kept. The rc.0 release record (CHG15) and publication stay with the Owner.

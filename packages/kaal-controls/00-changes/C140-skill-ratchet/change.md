# C140 change

## PLAN

1. Add the intent I18, the gap G106, the Requirements F201 and F202, the architecture A201, the trial `trial/trial.md` and the Cases T1506 to T1508. All three Cases are RED on the collector. (See Amendment 1 for the practical application.)
2. No Skill word, reference or script changes in the PLAN.

## DO

Not authorized by this PLAN, and not before core/C52 is merged into main and this collector is synced with it. Then:

1. Restructure the ratchet text within the Skill standard Core ratified: findability, the contrast, the worked example, the declaration fields only in `declaring-controls.md`, baseline, history and retirement.
2. Cases T1506 and T1507 GREEN; the package suite GREEN.
3. Kai runs `trial/trial.md` on the three agents. Each agent's run is recorded as a Research rehearsal record under `02-learnings/rehearsals/`, with the scores as its evidence. T1508 GREEN is the acceptance of the trial.

## ACT

A retro entry in the collector.

## Left open (for the CPO, with a recommendation)

- Dependence on C52. Recommendation: the DO waits for it, and the DO follows whatever Core ratified for size, layout and generation; a sentence in this PLAN that disagrees with C52 yields to C52.
- Number of runs. Recommendation: three runs per arm per agent, with and without the Skill, so the trial finishes in one automatic pass. The research was limited and the trial says so.
- Judge. Recommendation: a session other than the subject's; where the three agents can judge each other's answers, use that. Blinding will probably fail as in E1; the record states it.
- The pass bar (in `trial.md`): the Skill arm opens `SKILL.md` in every run, reaches 2 or more on contrast, example, baseline and history, and fail-closed unknown, scores 3 on clarity, and is not below its own agent's blank arm on any criterion. Recommendation: accept it. The bar is a judgment of the Owner, not a Case.
- Research owns the research protocol and the record contract (research/C2, #2467); controls owns the experiment content: the question, prompts, rubric, acceptance criteria and conclusions. The CPO asked to reuse C2 and not introduce a parallel record. Done: the records are Research's rehearsal records, one per agent, and only the rubric scores are ours. Recommendation: coordinate with Research on the technique name for the automated runs and on the evidence format before the DO; the DO follows C2 as ratified.
- Ids C140, I18, G106, F201, F202, A201, T1506 to T1508 are taken by hand; on a clash the newer pull request renumbers.

## Amendment 1 (2 Dec): the trial judges a ratchet that works

The Owner decided on #2465 (2 Dec): retain and amend C140, not harvest. The CPO's comments: the trial must demonstrate practical, successful application of a working ratchet by each agent with the Controls Library, not discovery or explanation; opening `SKILL.md` is diagnostic evidence and successful application is the product outcome; reconcile with the Ratchet Judge Library and the explicit dependency on Core C52; reconcile with Core's and Research's contracts; and reconcile the collector, because the diff held unrelated Architecture C17 files.

1. **Practical application.** A fourth prompt, P4, and a task repository (`trial/p4/task/`). The outcome is decided by `trial/p4/verify.mjs`, which runs the agent's gate through seven scenarios. The verifier is proven against a reference ratchet and seven mutants. Requirement F298, architecture A244, Cases T2209 (the verifier), T2210 (the trial text and the task) and T2211 (the records of the three agents against the P4 bar).
2. **R1 is diagnostic.** F202 and T1508 no longer require that every run opened `SKILL.md`; the run records whether it did. T1508 admits P4 runs.
3. **The Ratchet Judge.** The application uses the library's judge, and the Skill text this Change adds sits beside the guide of controls/C306 and does not repeat it (F298.6). The DO waits for C306's DO and for core/C52 on main.
4. **Research and Core.** research/C2 is ratified and the Research judgement is on main, so the records follow it as it stands. The Skill standard of core/C52 (#2574) is still an open promotion, and the DO waits for it.
5. **The collector.** The history of #2465 is from before main was squashed, so main cannot be merged into it. This PLAN is carried onto the collector `kaal/controls/skill-ratchet-v2`, cut from main, in a new pull request, with the unrelated Architecture C17 files gone. The old pull request stays open for the Owner to close once this one has shown the coverage above, and the old collector `kaal/controls/skill-ratchet` goes to Kai for deletion.
6. **Proof before this amendment.** T2209 is GREEN against a scratch copy of the DO (the verifier, the reference and the seven mutants) and RED on the collector, T2210 is GREEN with the task and the prompt, and each is caught under mutation. T2211 stays RED with T1508 until the Owner runs the trial.

`planned-red.json` lists T1506, T1507, T1508, T2209 and T2211. T2210 is GREEN at this PLAN, because the prompt and the task are PLAN content.

## Amendment 2 (2 Dec): library use is verified

The CPO asked on #3716: P4 must verify actual use of the Controls Library judge in addition to the seven behavioural scenarios, because a working, independently reinvented ratchet is not evidence of library adoption; and the two-of-three per-agent threshold is accepted for this bounded experiment, not as a general reliability claim. The verifier now hands the gate `judgeMode` through a probe that records each call and checks `library-use` (called in every scenario that reaches a verdict); `applied` needs all seven scenarios and that check. A seventh mutant, `reinvented`, is a correct ratchet that never calls the library, rejected on `library-use` alone (T2209). The prompt says the gate is to judge with `judgeMode`, row A and F298 say the same, and the bar text carries the bounded-experiment wording (F298.5, T2210).

## DO (amended)

In its collector, once core/C52 and the DO of C306 are on main: the Skill text of F201, and the verifier with its reference and mutants (`trial/p4/verify.mjs`, `reference/`, `mutants/`). The Owner runs the trial (P1 to P4) on the three agents.

## Left open (added)

- The P4 bar (two of three runs applied, no fewer than the blank arm). Recommendation: accept it. It is the Owner's judgement.
- The task is small on purpose. A harder task, such as a ratchet over a real check of a real repository, is a later trial.

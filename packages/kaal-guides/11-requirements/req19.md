---
id: REQ19
guid: 3d4bd823-7cfc-4c11-8978-37edcd6afd68
---

# REQ19 - GUIDES can re-evaluate one exact release artifact in a targeted rehearsal

When a release artifact differs from the one an earlier rehearsal evaluated, GUIDES can qualify that exact artifact without repeating the whole rehearsal. The package keeps a rehearsal of that kind, `20-learnings/rehearsals/RH3/`, with the marker `RH3.md` and `evals.json`, passing `kaal-guides verify eval RH3 --definition`.

**What it evaluates.** The artifact is the one the release names: the definition pins its content and tarball digests, and the evaluator never re-pins (on a digest mismatch it stops and reports to GUIDES). It has two parts, recorded separately: delivery-surface checks, which no agent performs (a fresh consumer outside the repository installs the exact tarball with the published SHARES; the delivered files equal the Pick list and the file-by-file comparison with the earlier artifact is stated; `help`, a valid Skill, an invalid Skill and a missing path give their verdicts), and agent scenarios, which are the tasks of RH2 unchanged, scored by RH2's final scorer, in all four arms (`bare`, `agents`, `skill`, `script`), once per cell, `bare` as the contemporary control, with a blind second grader and retained work.

**A targeted definition says so.** An authoring eval needs at least three repeats ([REQ10](req10.md)). A definition that declares fewer states `kaal.targeted`: the rehearsal it narrows (`against`) and why the narrower scope is justified (`reason`), the `reason` stating the observed difference between the artifacts. Without that declaration fewer than three repeats stays FAIL `REPEATS_TOO_FEW`; a `kaal.targeted` with an empty `against` or `reason` is FAIL `TARGETED_INVALID`.

**Qualification is declared before the run.** Every delivery check passes; every cell is scorable; per arm and task of `agents`, `skill` and `script` the functional score is not below the lowest score of the earlier rehearsal for that arm and task, and the blind grading shows no new fitness failure class; `bare` is recorded against the earlier range and neither qualifies nor disqualifies the artifact. Because `bare` is the baseline for whether GUIDES is useful at all, the report states each `agents`, `skill` and `script` cell against the contemporary `bare` cell of the same task, and an arm that shows no gain over `bare` is reported to the Owner, never silently passed. A missed criterion is not a rejection and not an acceptance: it is reported with its evidence and the artifact is on HOLD until the Owner decides. If the artifact differs from the earlier one in any file an agent reads or runs, the targeted scope no longer applies and the matter returns to the Owner for a wider scope.

**Independence.** The Owner chooses the evaluator; the definition names no model, runtime or evaluator.

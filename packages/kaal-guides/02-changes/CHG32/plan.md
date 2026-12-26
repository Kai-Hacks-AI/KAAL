## Intent

The Owner (#5316, 2026-12-26, Option C): one repetition per BASS arm for tasks 1 to 3 and three per arm for task 4, 24 evaluated sessions, a preliminary contrast and not a statistical qualification. "Assess native task-specific repetitions support; if gap, return governed proposal, no silent workaround." This PLAN is that proposal. It is a PLAN only: no DO, run, pin, re-pin or publication starts from it.

## Assessment (read from the collector `kaal/guides/rc1-learnings`, 2026-12-26)

- `eval-rules.ts` reads one `kaal.repeats` (default 1) into `facts.repeats`. Every cell loop (`judgeRuns`) and the contrast measurement (CHG29) use that single number; a cell is `<arm>/<task>/` for 1 and `<arm>/<task>/<k>/` for each of k = 1..repeats, for every task alike.
- An authoring task with fewer than 3 repeats is FAIL `REPEATS_TOO_FEW` unless the definition declares `kaal.targeted` (REQ19) or `kaal.exploratory` (REQ27).
- Result: there is no native way to give task 4 three repeats and tasks 1 to 3 one. This is a gap, not a configuration. The rejected workarounds are two definitions or hand-edited cells (loses one frozen definition digest and one run, and the instrument would call the missing or extra cells UNKNOWN or accept them unseen).
- Not a gap here, stated for completeness: grading retries and infrastructure retries are not repetitions. They are a separate budget that the evaluation proposal accounts for; they are not cells and this Change does not touch them.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-repeats-only-per-evaluation.md) | One repeat count for every task. | [REQ28](../../11-requirements/req28.md): a declared exploratory evaluation sets the count per task; cells and contrast measurement follow it. |

## What the DO does (nothing starts before approval)

1. **Declaration.** In an evaluation with a valid `kaal.exploratory`, `kaal.tasks.<id>.repeats` is optional: a whole number of at least 1. Any other value (not an integer, below 1, not a number) is FAIL `REPEATS_INVALID`. A task without it uses `kaal.repeats` (default 1).
2. **Refusal outside exploratory.** `kaal.tasks.<id>.repeats` without a valid `kaal.exploratory`, or together with `kaal.targeted`, is FAIL `REPEATS_INVALID`. The `REPEATS_TOO_FEW` rule for authoring tasks is untouched and still reads the evaluation-level number alone when nothing is exploratory.
3. **Cells.** For each executed arm and task the run must hold that task's count of cells: one folder `<arm>/<task>/` when its count is 1, `<arm>/<task>/<k>/` for k = 1..count otherwise. A missing cell stays UNKNOWN `RUN_CELL_MISSING` / `RUN_WORK_MISSING`. A `<k>` folder beyond the count, or a numbered folder where the count is 1 (or the reverse), is FAIL `CELL_OUTSIDE_REPEATS`. Declared equivalent arms (REQ27) hold none, as today.
4. **Contrast.** The CHG29 measurement of a declared contrast uses the contrasted task's own count, for every contrasted executed arm.
5. **Counts.** The verdict records, per task, the count in force and the number of cells expected and found, so the 12 + 12 = 24 of the Owner's option can be read from the verdict rather than computed by hand.
6. **Guidance.** `references/evaluating-skills.md` states in the exploratory paragraph that a task may carry its own count, that it is not a way to reach a smaller default for a qualifying evaluation, and that retries are not repetitions.

## Test Case (written in the DO, named here)

TC99 (verifies REQ28), isolated fixtures, RED today because `kaal.tasks.<id>.repeats` is ignored: (a) exploratory, tasks 1 to 3 default 1 and task 4 with 3: definition PASS with the note; a complete run of 12 + 12 cells passes the cell check, expected 24 cells reported; (b) the same run missing a task 4 repeat: UNKNOWN `RUN_CELL_MISSING`; (c) a fourth task 4 repeat folder: FAIL `CELL_OUTSIDE_REPEATS`; (d) task 4 stored as `4/` while its count is 3, and `4/1/` while its count is 1: FAIL `CELL_OUTSIDE_REPEATS`; (e) `repeats` of 0, 1.5 or "3" on a task: FAIL `REPEATS_INVALID`; (f) a task `repeats` without `kaal.exploratory`: FAIL `REPEATS_INVALID`, and an authoring eval with 1 repeat and no declaration still FAIL `REPEATS_TOO_FEW`; (g) with `kaal.targeted`: FAIL `REPEATS_INVALID`; (h) a Script arm declared equivalent to Skill: its cells are not expected at any count and any result for it stays FAIL `EQUIVALENT_ARM_HAS_RESULTS`; (i) a contrast on task 4 with only one of three repeats graded for one arm: UNKNOWN `INTENT_UNEVIDENCED`; with all three: measured.

## Stated limits and relation to the rest

- Task counts do not make a result qualifying. The `EXPLORATORY_NOT_QUALIFYING` note and its words stay as REQ27 states them.
- Statistical adequacy of a given distribution of counts is not judged; the declared `basis` of `kaal.exploratory` must justify it and the reader judges the claim.
- The evaluation proposal for RH1 (definition re-pin, independent pilot, budget) is a separate document and PR; it depends on this Change for the definition to be expressible. The re-pin to the published rc.0 does not.

## Not this Change

No change to REQ10, REQ19 (`kaal.targeted`), REQ24 (INT3 measurement rules other than the count it reads), REQ27, ARMS_BASS or `RESULT_FILES`; no change to any existing definition, run or verdict (RH1 to RH3, KHAI PLAYS); no RH1 definition edit, pin or re-pin, no evaluation run, evaluator or grader session; no Windows path work (CHG27); no WIRE, tag or publication.

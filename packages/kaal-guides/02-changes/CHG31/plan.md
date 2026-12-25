## Intent

The CPO (#5316, 2026-12-22): "A justified exploratory design should not require a waiver solely because it departs from a default count." BASS in its simplest exploratory form is one representative task, one harness, one fresh run per incremental arm (Bare, Agents, Skill, Script), four runs or fewer with documented equivalence; "a deliberately lightweight development technique, not statistical validation". GUIDES should make this simple path legitimate and recommend more substantial designs for claims needing stronger evidence. Kai (2026-12-25): GO to write this PLAN. The PLAN only; not a DO, a run or a publication.

## Observed (current behaviour, read from the collector `kaal/guides/rc1-learnings` and the recorded diagnostics)

- `eval-rules.ts`: an authoring eval with `kaal.repeats` below 3 is FAIL `REPEATS_TOO_FEW` unless `kaal.targeted` is declared. `kaal.targeted` requires an earlier rehearsal of the package that passed the gate and has a run (REQ19), so a first evaluation cannot use it.
- The four arms are required in order (`ARMS_BASS`); a cell with no result is UNKNOWN `RUN_CELL_MISSING`, with no way to say it was deliberately not executed.
- The same `REPEATS_TOO_FEW` was recorded for three KHAI PLAYS definitions: Faust I (#45), Lenz (#49) and the Intendant (#218, eight cases, three distinct arms, two harnesses, 48 runs, Script equivalent to Skill, a waiver needed).
- Everything that must stay mandatory already exists and is unchanged by this Change: intent citations (REQ10), predeclared assertions, pinned digests, the definition snapshot bound to each run, UNKNOWN for absent evidence.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-exploratory-path.md) | No exploratory path: fewer than 3 repeats fails unless targeted. | [REQ27](../../11-requirements/req27.md): a declared exploratory definition passes without a waiver and is labelled not qualifying. |
| [GAP2](gaps/GAP2-equivalent-arm-not-representable.md) | An arm equivalent to an earlier one cannot be left out honestly. | REQ27: it is declared with a reason, is not an executed result and counts for nothing. |

## What the DO does (nothing starts before approval)

1. **Declaration.** A definition may carry `kaal.exploratory`: `question` (what the evaluation observes), `limits` (what it does not claim), `basis` (why its repeat count is justified), and optionally `equivalent`: a list of `{ arm, to, reason }`. Any field absent or empty is FAIL `EXPLORATORY_INVALID`. `arm` is not `bare`, and `to` is an earlier arm of the BASS order; otherwise FAIL `EXPLORATORY_INVALID`. `kaal.exploratory` together with `kaal.targeted` is FAIL `EXPLORATORY_INVALID` (they answer different questions).
2. **Repeats.** With a valid `kaal.exploratory` the default of three does not apply: `kaal.repeats` of 1 or more is accepted for authoring tasks and no `REPEATS_TOO_FEW` is raised. Without the declaration nothing changes: fewer than three stays FAIL `REPEATS_TOO_FEW`, and `kaal.targeted` is untouched.
3. **Equivalent arms.** For a declared equivalent arm the run is not required to hold its cell: no `RUN_CELL_MISSING` or `RUN_WORK_MISSING`. The arm adds nothing to the benchmark totals. If the run does hold results for it, that is FAIL `EQUIVALENT_ARM_HAS_RESULTS` (a contradiction, not silently ignored). A missing cell of an arm that was not declared equivalent stays UNKNOWN as today.
4. **Labelling.** Every verdict for such a definition and run carries the note `EXPLORATORY_NOT_QUALIFYING`: this result is not equivalent to a qualifying evaluation and supports no claim of statistical generalisation. The note is information, never a FAIL, and PASS keeps its meaning (structure and evidence are consistent); GUIDES itself never turns an exploratory result into a qualification. The declaration is part of the evals.json the run snapshots, so it is frozen with the definition digest.
5. **Guidance.** `references/evaluating-skills.md` gains a short table of recommended repetition strategies by scenario, saying for each what is a default and what is a minimum: exploratory BASS (one run per arm, legitimate, declared); harness portability (one fresh run per task and arm on each selected harness, each harness its own run folder); deterministic validation (meaningful distinct inputs and boundaries, not repeated identical inputs); behavioural consistency (several independent sessions); statistical benchmarking (justified sample size and analysis). It states that additional tasks, repeats and harnesses are justified follow-up designs, not automatic multipliers.

## Test Case (written in the DO, named here)

TC98 (verifies REQ27), isolated fixtures, RED today because none of this exists: (a) an exploratory definition with every field, repeats 1: definition PASS with the note and no `REPEATS_TOO_FEW`; (b) the same without the declaration: FAIL `REPEATS_TOO_FEW` as today; (c) each missing field: FAIL `EXPLORATORY_INVALID`; (d) with `kaal.targeted` as well: FAIL; (e) `equivalent` for `bare`, or `to` not earlier: FAIL; (f) Script equivalent to Skill, a run with the other three arms complete: no `RUN_CELL_MISSING`, totals exclude Script, the note present; (g) the same run holding a Script cell: FAIL `EQUIVALENT_ARM_HAS_RESULTS`; (h) a missing cell of an undeclared arm: still UNKNOWN.

## Stated limits and relation to the wider scope

- This is a narrow first slice of the purpose and sufficiency work in the rc.1+ scope (`/mnt/project-files/guides/rc1/eval-scope-and-semantics.md`, items B and C); it does not foreclose the broader purpose and design declaration, and it keeps the three-repeat default for everything that does not declare itself exploratory.
- It does not accept a harness dimension in the cell layout; harness portability uses one run folder per harness, which the current model already allows.
- It does not make an exploratory result usable for qualification, promotion or a release claim. A consumer's gate reads the `EXPLORATORY_NOT_QUALIFYING` note; changing those gates is not here.
- It checks that the limits are stated, not whether they are true; the reader judges the claim against the declared limits.

## Not this Change

No change to REQ10 intent rules, `kaal.targeted` (REQ19), the arms order or ARMS_BASS, `RESULT_FILES`, the Windows path work (CHG27) or the INT3 work (CHG29); no execution ledger or orchestrator provenance; no evaluation run, evaluator or pin; no change to any existing definition, run or verdict (RH1 to RH3, KHAI PLAYS #45/#47/#49); no WIRE, tag or publication.

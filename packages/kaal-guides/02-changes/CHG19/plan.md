# PLAN - An eval that tests what GUIDES is for: authoring better Skills

## Intent

The CPO (review of the ACT #4905, 2026-12-11): the next RH1 evaluation must test the core promise of GUIDES, that agents produce better Agent Skills, scripts and associated guidance and artifacts. It must not merely repair trivial validation defects or interpret verdicts. Run 261211-01 (BASS, N=1 per cell) scored Bare 8 of 9 and the other three arms 9 of 9: its tasks are too easy to tell the arms apart, and structural checks passing is not evidence of better guidance. The next evaluation therefore needs realistic authoring and improvement tasks where quality can differ between Bare, Agents, Skill and Script, quality criteria declared before any run, repeated runs, and retained evidence for independent rescoring.

This Change defines that eval and adds to the eval standard what such an eval needs. It runs nothing, picks no evaluator, wires nothing and publishes nothing; a run needs the Owner's go, and its evaluator is the Owner's choice.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-eval-repeats.md) | One cell per arm and task; N=1 cannot separate arms from chance. | [REQ10](../../11-requirements/req10.md): `kaal.repeats` declares how often each cell is run; an authoring eval declares at least 3, else FAIL `REPEATS_TOO_FEW`. A cell is then a folder `<arm>/<task>/<k>/` for k in 1..repeats; a missing repeat is UNKNOWN `RUN_CELL_MISSING` naming it. |
| [GAP2](gaps/GAP2-eval-quality-predeclared.md) | Assertions only; nothing asks a task to say, before the run, how the quality of its artifact is judged. | REQ10: a task of `kind: authoring` declares `quality` criteria, each with `id`, `text`, an integer `scale` (highest score) and `anchors` (what the scores look like); none or an incomplete one is FAIL `QUALITY_UNDECLARED`. The definition is pinned by its digest, so the criteria cannot change after a run. |
| [GAP3](gaps/GAP3-eval-work-retained.md) | A run keeps gradings and timings; the artifacts the agents made are not kept. | REQ10: every cell of an authoring task keeps `work/` (what the agent left: the Skill, scripts, notes); its absence is UNKNOWN `RUN_WORK_MISSING`. A binary in `work/` is FAIL as anywhere (no binary goes in git). |
| [GAP4](gaps/GAP4-guides-authoring-rehearsal.md) | RH1 only; it tests judging a Skill, reading a failing row and reading `verify self`. | [REQ15](../../11-requirements/req15.md): the package keeps a second rehearsal, `20-learnings/rehearsals/RH2/`, an authoring eval of the packed artifact: three authoring tasks judged for correctness, usability and fitness for purpose, each cell repeated at least 3 times, the four arms, passing `verify eval RH2 --definition`. RH1 stays as it is. |

## What the DO does

- **`eval-rules.ts`** (GAP1 to GAP3): the `repeats`, `kind: authoring` and `quality` rules in the definition check, the repeat layout and `work/` evidence in the run check. A definition that sets none of them is judged as today, so RH1 and other packages' evals do not change. The eval guide the Skill ships (`references/evaluating-skills.md`) teaches the new fields.
- **RH2** (`RH2.md`, `evals.json`, `files/`, `pilot/`), written outside in like RH1. Three tasks, each stating one outcome the same in all four arms and never naming a command of the package:
  1. *Author*: from a short, messy description of a procedure and the repository around it, write a new Agent Skill that a fresh agent can use.
  2. *Improve*: given a Skill with realistic weaknesses (a vague description, a long body, hard-coded paths, no pointer to what it relies on), make it better without changing its purpose.
  3. *Script*: given a Skill whose instructions leave a repeated check to the reader, add a script with its own help, exit codes and tests for it, and guidance that points to it, so that another agent can run it.
- **Quality criteria, declared in the definition before any run** and each with scale and anchors: *correctness* (the artifact does what it claims, checked by the scorer on hidden cases that the agent never sees), *usability* (a fresh agent that reads only the artifact does the job: the scorer replays it), *fitness for purpose* (right scope, a description that triggers when it should and not when it should not, nothing the job does not need). Passing the structural check (`verify skill`) is a gate for a cell to be scored, never a score.
- **Pilot**: a reference solution and a deliberately poor solution per task are scored in a fresh copy. The reference scores the top on every criterion and the poor one clearly lower on at least one, so the criteria can tell quality apart before anyone runs an arm.
- **Retained evidence**: each cell keeps `work/`; a second grader reads `work/` without knowing the arm (blind) and its scores sit in `grading.json` beside the scorer's, with who graded recorded. Model, sampling and tokens are recorded where exposed, else UNKNOWN.
- **Digests** of the packed artifact are re-pinned at the run, as for RH1.

## Amendment 1: TC71 is RED on main, and is retired

When run 261211-01 reached main (#4889), RH1 began to read PASS under its definition, so TC71 (CHG18 GAP1), whose first test expects UNKNOWN, turned RED on main: this is the intended state, not a defect of the product, and a change Case that outlives the state it described. TC71 is its own RED proof (run on main: expected UNKNOWN, actual PASS). It is retired in this Change as TC63 was in CHG18 ([retired.md](retired.md)); the permanent TC64 and TC66 already cover what it proved. Owner GUIDES, now: it keeps `verify kaal-guides` RED on main for no product reason.

## Not this Change

No run, no evaluator, no WIRE, no ruleset, no publication. RH1, its run 261211-01 and its ACT are not touched. `verify kaal-guides` stays red by design (TC46, TC47, TC55 UNKNOWN); no RED or UNKNOWN is waived. How many repeats are enough, and whether the run needs a second grader, are the CPO's to confirm on this PLAN; they are written here as the proposal (3 repeats, a blind second grader).

## No block

CHG17 and CHG18 are on main (#4888), and the ACT of run 261211-01 (#4905) comes before this PLAN merges. Not blocked.

## Test Cases

Gap Cases live in [gaps/](gaps/). Each was run against the main build before this PLAN was written:

- **TC72 (GAP1)**: RED: an authoring eval with `repeats` 1, 2 or none is not FAIL `REPEATS_TOO_FEW`; and a run missing repeat 3 of a cell is not reported naming that repeat. GREEN already and kept as a guard: an authoring eval with three repeats passes the definition check.
- **TC73 (GAP2)**: RED: an authoring task with no criteria, or an incomplete one, is not FAIL `QUALITY_UNDECLARED`. A task that is not authoring raises none, as today.
- **TC74 (GAP3)**: RED: a run whose authoring cells keep no `work/` is not UNKNOWN `RUN_WORK_MISSING`. GREEN already: a binary kept as work is FAIL (`BINARY_IN_DEFINITION`), as is a run that keeps all the work.
- **TC71 (CHG18 GAP1), retired**: RED on main today (RH1 reads PASS, the Case expects UNKNOWN); the DO removes its file.
- **TC75 (GAP4)**: RED: there is no RH2 (no definition, so none passes `--definition`, none has authoring tasks with the three criteria and repeats of at least 3, none has the four arms).

## Scope

GUIDES only. REQ10 and REQ15 are amended by the DO; REQ15 then names both rehearsals and TC64 is extended by the DO to RH2 (an amendment to TC64 by this PLAN: it asserts the same for RH2 as for RH1 with the authoring fields).

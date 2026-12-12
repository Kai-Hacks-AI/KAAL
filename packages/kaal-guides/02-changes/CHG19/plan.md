## Intent

The CPO (review of the ACT #4905, 2026-12-11): the next RH1 evaluation must test the core promise of GUIDES, that agents produce better Agent Skills, scripts and associated guidance and artifacts, not merely repair trivial validation defects or interpret verdicts. Run 261211-01 (BASS, N=1 per cell) scored Bare 8 of 9 and the other three arms 9 of 9: its tasks were too easy to tell the arms apart.

Kai (same day): the tasks must be based on the capability's intent, so that the test is a fair test of a hard task and not a random one. The eval standard that makes this checkable (tasks cite the intent they exercise, quality declared before the run, repeats, retained work) and the guide that teaches it are the Change CHG21. This Change is the one eval that follows from them: **RH2, an authoring eval of the packed GUIDES artifact**, derived from GUIDES' intent. It runs nothing, picks no evaluator, wires nothing and publishes nothing.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-guides-authoring-rehearsal.md) | RH1 only; it tests judging a Skill, reading a failing row and reading `verify self`. | [REQ15](../../11-requirements/req15.md): the package keeps a second rehearsal, `20-learnings/rehearsals/RH2/`, an authoring eval of the packed artifact, derived from GUIDES' intent (`10-intent/`, CHG21): three authoring tasks, each citing the intent it exercises and judged for correctness, usability and fitness for purpose, each cell repeated at least 3 times, the four arms, passing `verify eval RH2 --definition`. RH1 and its run stay as history. |

## What the DO does

- **RH2** (`RH2.md`, `evals.json`, `files/`, `pilot/`), written outside in like RH1 and derived from the intent files, never from what is easy to score. Three tasks, each stating one outcome the same in all four arms, never naming a command of the package, and hard enough that the arms can differ:
  1. *Author*: from a short, messy description of a procedure and the repository around it, write a new Agent Skill that a fresh agent can use.
  2. *Improve*: given a Skill with realistic weaknesses (a vague description, a long body, hard-coded paths, no pointer to what it relies on), make it better without changing its purpose.
  3. *Script*: given a Skill whose instructions leave a repeated check to the reader, add a script with its own help, exit codes and tests for it, and guidance that points to it, so that another agent can run it.
- **Quality criteria, declared in the definition before any run**, each with scale and anchors: *correctness* (the artifact does what it claims, checked by the scorer on hidden cases that the agent never sees), *usability* (a fresh agent that reads only the artifact does the job: the scorer replays it), *fitness for purpose* (right scope, a description that triggers when it should and not when it should not, nothing the job does not need). Passing the structural check (`verify skill`) is a gate for a cell to be scored, never a score.
- **Pilot**: a reference solution and a deliberately poor solution per task are scored in a fresh copy. The reference scores the top on every criterion and the poor one clearly lower on at least one, so the criteria can tell quality apart before anyone runs an arm.
- **Retained evidence**: each cell keeps `work/`; a second grader reads `work/` without knowing the arm (blind) and its scores sit in `grading.json` beside the scorer's, with who graded recorded. Model, sampling and tokens are recorded where exposed, else UNKNOWN.
- **Digest lifecycle** (CPO and Owner, review of this PLAN): pinning the packed artifact's digests into `evals.json` happens **before** the evaluation, under GUIDES' responsibility and with the authorization of the Owner. The evaluator never re-pins: it rebuilds the artifact, rehashes it, and if the digest differs from the pinned one it **stops and reports to GUIDES**, which reconciles the definition separately before any run. `RH2.md`'s Evaluator chapter says so, and the run records only the digests it observed. TC64 is extended by the DO to RH2 (an amendment to TC64 by this PLAN: it asserts of RH2 what it asserts of RH1, plus the authoring fields).
- **Alignment with CHANGES' evaluation contract:** CHANGES CHG14 (REQ26, #4918) states the same rule for its own eval: the evaluator never re-pins the definition or the artifact, and on a digest mismatch stops and reports to the capability, which reconciles separately. RH2 follows it word for word in its Evaluator chapter. If the agreed contract holds more than that, the DO raises the difference on this PLAN first.

## Not this Change

No run, no evaluator, no WIRE, no ruleset, no publication. RH1, its run 261211-01 and its ACT are not touched. `verify kaal-guides` stays red by design (TC46, TC47, TC55 UNKNOWN); no RED or UNKNOWN is waived. How many repeats are enough, and whether the run needs a second grader, are the CPO's to confirm; they are written here as the proposal (3 repeats, a blind second grader).

## Block

**BLK1: CHG21 on main.** RH2 is judged by the eval standard that CHG21 writes (tasks cite the intent they exercise, quality declared before the run, repeats, retained work), and derived from the intent file CHG21 adds (GAP7). The DO starts when CHG21's DO is on main.

## Test Cases

**TC75 (GAP1)** is the gap Case: RED today, there is no RH2 and so no Evaluator chapter that says the evaluator never re-pins and stops and reports on a mismatch (none passes `--definition`, none has authoring tasks with the three criteria and repeats of at least 3, none has the four arms). The standard's own Cases (repeats, predeclared quality, retained work: TC72 to TC74) moved to CHG21 with their guids.

## Scope

GUIDES only. REQ15 is amended by the DO to name both rehearsals.

## Amendment 1: the evaluation as a whole can exercise an intent (CPO HOLD on #4978)

The CPO read INT1 to INT3 of GUIDES against the tasks: INT1 is exercised by the authoring tasks and INT2 by improving weak guidance (task 2), but **INT3 (why guidance must be evaluated) is the rationale of the BASS evaluation as a whole, not of task 3**. The DO had cited it from task 3 only so that the definition gate would not read UNKNOWN `INTENT_UNCOVERED`; the CPO asked to remove that artificial association and explain the coverage at evaluation level. The eval standard (REQ10) has no way to say that, so the standard gains one, and the DO uses it.

| Gap | Current | Target |
| --- | --- | --- |
| [GAP2](gaps/GAP2-eval-level-intent.md) | Only a task's own citation covers an intent. | REQ10: `kaal.intent` lists `{ guid, covers }` entries, each an intent that the evaluation as a whole exercises and the text of how. It counts for coverage only: it never replaces a task's own citation (`TASK_INTENT_MISSING` stays), the guid resolves in `10-intent/` (`INTENT_UNKNOWN`), a guid of architecture or source is `TASK_SOURCE`, and an entry with no `covers` text is `INTENT_INVALID`. |

TC82 (GAP2, 4 tests) is RED today in three tests (run against main: no rule reads `kaal.intent`); the fourth passes and stays as a guard. The DO adds the rule to `eval-rules.ts` and states it in REQ10, then RH2 cites INT1 and INT2 in its tasks and INT3 in `kaal.intent` with its `covers` text.

**The second correction needs no Case.** The CPO also found that the scorer's check that nothing outside the Skill changed only compared the original files, so a new file outside the permitted folder escaped it. The DO changes the scorer (`pilot/score.ts`) to start from the arm's own baseline (the task's files plus what that arm is given: `AGENTS.md`, the Skill folder of the package, or the installation) and to fail on any other file outside the Skill folder; the pilot shows it (a stray file earns less than every assertion). This is pilot code, verified by the pilot itself, not a requirement.


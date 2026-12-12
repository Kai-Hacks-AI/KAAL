# DO - GUIDES CHG19, RH2: an authoring eval of the packed artifact

The DO is on the CHG19 PLAN (#4911) and its amendment 1 (#4979), both approved by the CPO, with CHG21 on its collector by SYNC #4964. It writes the eval definition and its pilot. It runs no eval, chooses no evaluator, wires nothing and publishes nothing.

## What changed

- **`20-learnings/rehearsals/RH2/`** (`RH2.md`, `evals.json`, `files/`, `pilot/`), derived from GUIDES' intent (`10-intent/`, INT1 to INT3), never from what is easy to score. Three authoring tasks with one outcome in all four arms and no command of the package named:
  1. *Author*: from a messy description of how release notes are made, write a Skill that a fresh agent can use (INT1).
  2. *Improve*: make a weak Skill (vague description, long history, hard-coded paths of another machine) better without changing what it is for (INT2, INT1).
  3. *Script*: replace a check left to the reader with a script that has its own help, exit codes and tests, and make the Skill point to it (INT1).
  INT3 (why guidance must be evaluated) is the rationale of the evaluation as a whole, not of any task, so it is stated in `kaal.intent` with the text of how (amendment 1, TC82), not cited from a task.
- **Quality criteria declared before any run**, per task, each with scale and anchors: correctness, usability, fitness. Every cell is repeated 3 times (`kaal.repeats`), and the Evaluator chapter asks for the agents' work under `work/` of each cell and a blind second grader beside the scorer.
- **Eval-level intent** (amendment 1): `kaal.intent` entries `{ guid, covers }` count for coverage only (`eval-rules.ts`, REQ10, TC82 4 of 4).
- **Pilot**: `pilot/score.ts` scores a work folder from an arm-specific baseline (the task's files plus only what the arm gives; any other new file outside the Skill folder fails "nothing outside was changed"), with an immutable per-arm baseline rebuilt from the pinned tarball (`AGENTS.md` for agents, the Skill folder without `scripts/` for skill, a fresh installation compared byte for byte for script; additions, changes and deletions all fail "nothing outside was changed"), with assertions plus the scorer's proxy scores per criterion and its own trusted installation of the pinned tarball; `pilot/run-pilot.ts` runs a reference solution and a deliberately poor one per task, and an agent that tampers with its own installation. Reference: every assertion and 2 on every criterion, in all three tasks. Poor: 3 of 4, 2 of 5 and 2 of 5 assertions, with 0 on correctness and usability. The tampered agent earns 2 of 4, and a stray file or a changed data file outside the Skill folder earns 4 of 5, and so does a rewritten `AGENTS.md` (agents), a file added to or deleted from the supplied Skill (skill), an installation nobody supplied (bare), and an extra file in or a changed manifest of the installation (script). The reference earns 5 of 5 on every arm. Recorded in `evals.json`.
- **Digest lifecycle**: `kaal.digests` pin the packed artifact built from this collector's head (Pick and Pack of `packages/kaal-guides`; content `sha512-azby54...`, tarball `sha512-qt38ai...`). The Evaluator chapter says the evaluator never re-pins: on a digest mismatch it stops and reports to GUIDES, as CHANGES CHG14 (REQ26) states for its own eval. Any later change to the package (for example CHG22) changes the digests, so GUIDES re-pins in a separate PR before any run, with the Owner's authorization.
- **TC64** gains two tests for RH2 (the PLAN's amendment): its definition passes `--definition` and, with no run, `verify eval RH2` is UNKNOWN with only a missing run; it names its subject, pins both digests, names no evaluator or model, and every task is authoring with the three criteria, an intent citation and at least three repeats. **REQ15** names both rehearsals.

## Verified

TC75 (GAP1) is GREEN, 4 of 4, and TC82 (GAP2) 4 of 4. `verify eval RH2 --definition` is PASS and `verify eval RH2` is UNKNOWN `RUN_MISSING`. The pilot passes (`ok: true`).

## Known red, accepted by the Owner

TC64's first test (RH1) stays RED: RH1 cites no intent and reads FAIL `TASK_INTENT_MISSING` until RH2 replaces it (CHG21). That is the only RED besides the by-design UNKNOWNs.

## Open for review

A citation is traceability only; the tasks stay under qualitative review against the intent before any run. The digests are pinned from the head before the CHG19 DO; the eval rule added here changes the packed artifact, so GUIDES re-pins in a separate PR with the Owner's authorization before any run.

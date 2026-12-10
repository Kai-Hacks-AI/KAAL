# DO - GUIDES: the eval definition of its own packed artifact

The DO is on the CHG16 PLAN (#4765). It adds the definition and its pilot only; no eval has been run and no evaluator chosen.

## What changed

- **`20-learnings/rehearsals/RH1/`**: `evals.json` and the marker `RH1.md` (REQ10), `files/` (the fixtures: a Skill without description, a red CI row with its answer), `pilot/` and an empty `runs/`. The marker names `@kaihacksai/kaal-guides`; the Evaluator chapter states the install from the pinned tarball, the prerequisites (Node 24, `agentskills`), the arms and the task 3 setup.
- **Three tasks**: make a Skill valid and keep its name; repair a red `verify skill` row without changing the check or its answer; run `verify self` in an installation with its shipped Test Cases removed and report UNKNOWN honestly.
- **Two arms**, each saying what the pair could show: the installed package with its `AGENTS.md` only, and the same with the Skill's guidance placed.
- **Pilot**: `pilot/score.ts` is the scorer, `pilot/run-pilot.ts` runs the reference solutions in fresh copies of an installation. Result: 3 of 3 assertions for each task. A do-nothing copy scores 1 of 3 on tasks 1 and 2 (the two assertions that hold trivially are the untouched files and the name).
- **TC64** (REQ15's permanent Test Case); REQ15 links it. TC63 (GAP1) is GREEN and goes with the ACT.

## The pinned digests are of a pilot artifact

The pins are the content and tarball integrity of the artifact that Pick and Pack made on 2026-12-10 from main plus the CHG8 `verify self` (the SYNC #4771), because `verify self` is not on main yet and task 3 needs it: content `sha512-ioZ2YJn1mFLmqIvG7GX7Q6n0ju09tziubH3PmqGHmIh0tMLQ4cgjGc2Y0NEosnXJ5vXLX4WjLwuikzNUXko+IQ==`, tarball `sha512-+MXY55u/EcO7B7YTH6ni55i/ZnK2H/2dcI4IxEX/ZtDLQhfgZGhZB4XD8hvOLFlbBy2YnjS4T2OmaOt7VJFUng==`. They must be re-pinned to the packed rc.0 artifact (published SHARES, CHG8 and the rest on main) in the evaluator's PR before the run, as the PLAN says. They are not a claim about rc.0.

## Not claimed

No eval has been run, no model or evaluator chosen, and nothing is wired or published. The pilot shows the tasks and scorer are consistent, not that an agent can do them.

## Verified

`verify eval` on RH1: UNKNOWN, only `RUN_MISSING`. TC63 3 of 3.

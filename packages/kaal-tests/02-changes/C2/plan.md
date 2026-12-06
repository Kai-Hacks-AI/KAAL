# PLAN - kaal-tests: read an outcome right, and say UNKNOWN when nothing can be observed

## Why

The eval baseline and the cross-matrix of 4 December found three things that belong to kaal-tests:

1. With the Skill on main and without it, an agent classified a thrown error as RED (REQ2: UNKNOWN) and called an empty file complete. The Skill states no rule for either ([RH0 run 261204-02](../../20-learnings/rehearsals/RH0/runs/261204-02/run.json)).
2. The wrapper turns a Case with nothing executable into a failure. PACKAGES' T4 and T5 are prose (`.md`) Cases, and `kaal-tests run` on them crashes with `ERR_UNKNOWN_FILE_EXTENSION`, so a missing observation reads as a failed one.
3. Our own block Cases are RED when a supplier cannot run its Case, for example B1 without `npm ci` in kaal-packages. That is indistinguishable from the capability being absent. UNKNOWN is never RED.

## Move: current to intended

One small Change on the current truth, in three parts. It waits for nothing in C1, and C1's DO later carries the Skill into `13-source/skill` with the rules, and the observer replaces the wrapper.

- **Skill:** `SKILL.md` states the REQ2 and REQ3 rules, and the exit code below.
- **Wrapper:** a file that holds nothing executable (not a Node-runnable test file) is reported `UNKNOWN: <file> has nothing executable` with exit code 3, apart from a failure (1) and a tool error (2). The Skill states the three codes.
- **Block Cases:** a supplier Case that cannot run because the supplier's own dependencies are not installed ends UNKNOWN (the block Case is skipped), not RED. A present, runnable Case that fails is still RED. UNKNOWN is never readiness: a skipped block Case is not GREEN, so the Change stays open. The supplier tree the block Cases read can be set by `KAAL_TESTS_SUPPLIER_ROOT`, so the outcome can be observed on fixtures.

## What this Change contains

- [G1](gaps/G1-skill-states-the-reading-rules.md): the Skill states how to read an outcome (target REQ5). Its change Case reads the retained re-run of the frozen eval and never the wording of `SKILL.md`.
- [G2](gaps/G2-nothing-executable-is-unknown.md): a file with nothing executable is UNKNOWN (target NFR5). Its change Case runs the wrapper on a prose Case, and checks that a passing and a failing test file still give 0 and 1.
- [G3](gaps/G3-a-supplier-that-cannot-run-is-unknown.md): a supplier Case that cannot run is UNKNOWN (target NFR5). Its change Case runs the real block Case (B1) against three fixture supplier trees and checks the observable outcome end to end: GREEN, RED on a failed assertion, and UNKNOWN (skipped, never a pass) when dependencies are declared but not installed.

All three change Cases are RED today. The DO makes them GREEN and re-runs the same frozen eval with fresh agents, both arms, retained as `runs/261204-03`. One run per arm is exploratory.

## Out of scope

Discovery, the tracer and the report schema (C1). Anything in PACKAGES: whether T4 and T5 become executable or declared prose is theirs. The PR-driven eval setup is held elsewhere.

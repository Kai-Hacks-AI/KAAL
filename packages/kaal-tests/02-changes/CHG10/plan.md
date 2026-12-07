---
id: CHG10
guid: 7c8a1f68-fdf2-4fb9-9a2e-ccb6f4d40f96
---

# PLAN - kaal-tests: run and the other commands exit through SHARES

## Why

The independent evaluation of 5 December (#4086, run 261205-02) found TESTS' exit codes inverted against the SHARES command contract: `run` exits 3 for UNKNOWN (nothing executable) and 2 for a tool failure, and an unknown command exits 2, while SHARES says 2 is UNKNOWN and 3 is ERROR. CHG7 fixed `verify`, which exits through SHARES; `run`, a usage error and a failing scan still use the old codes. The Skill documents the old codes, so an agent following it learns the inverted meaning.

## Move: current to intended

One requirement in the enduring solution, REQ20, with a target Case beside it. The gap GAP1 and its change Case are the only parts that live in this Change.

- **`run <test-file>` exits through SHARES.** The test output still goes to the terminal as today. The exit code is the SHARES code for the evidence of the one file, with one precedence, the same as for `verify`: ERROR when the command itself failed, such as a missing file; otherwise FAIL when an assertion failed, even if the run also crashed; otherwise UNKNOWN when nothing reliable was observed (a thrown error, a skipped or todo test, a file that did not load, an early exit, a file with nothing executable); otherwise PASS when every test passed and the run is complete. TESTS owns that observation meaning only; the numbers belong to SHARES, and the Cases ask SHARES for them (`exitCodeOf`, `createResult`) instead of restating them. Assertion failure (FAIL), insufficient evidence (UNKNOWN) and an execution error (ERROR) stay three distinct results. A thrown error is UNKNOWN, never FAIL, as the Skill already says.
- **A usage error is ERROR.** An unknown command, a missing argument and a scan that could not run report ERROR, never UNKNOWN.
- **`check-test-cases` stays facts.** It exits 0 whenever the scan ran, as documented, and reports ERROR when it could not run.
- **`observe` is a tracked temporary compatibility exception.** Its report and its former exit status (0 whenever a report was produced) are the one deliberate departure from the SHARES contract. It is kept only so existing consumers keep working, is not extended, and is removed in its own Change before the stable `0.0.1`; the readiness record lists it as outstanding.
- **Consumers are reconciled before the DO.** `run` changes its public exit status: nothing executable and a thrown error become UNKNOWN, and a tool failure becomes ERROR. The DO runs the consumers that call `run` (TESTS' own consumer test and any Case or workflow on `main` that does) and records the result; Engineering's gate G uses `verify`, which does not change.
- **Skill.** Its exit-code section is rewritten to the SHARES meaning, which needs an eval re-run because the Skill hash is pinned by an eval Case. It is the DO's part.

## What this Change contains

- REQ20 with its target Case beside it (a passing, a failing, a throwing, a skipped, a nothing-executable and a missing file; an unknown command).
- [GAP1](gaps/GAP1-run-exits-through-shares.md) (target REQ20) with its own change Case on a different fixture. Both Cases are RED today.

## Out of scope

Removing `observe`, any change to `verify` or to `observer@1`, and the SHARES mapping itself. No DO is authorized.

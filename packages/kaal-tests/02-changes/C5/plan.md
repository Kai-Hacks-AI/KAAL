# PLAN - kaal-tests: observe a Case by guid, and the versioned Observer report

## Why

A consumer should not have to run or parse a Case itself. TESTS supplies the observation, and the consumer chooses how to pipe and interpret it. Today a block Case runs a supplier's Case itself, and the Case standard (C4, REQ13) says a Case executes nothing. This Change supplies the path that needs no Case to run another: `kaal-tests observe <guid>` and one versioned report. Any consumer (Engineering, CI, CONTROLS, GUARDS) may use it; what it runs, how it passes the report on and how it reads the result are its own choice.

## Move: current to intended

One requirement in the enduring solution, REQ14, with its target Case TC49. It pulls forward the observation half of C1's REQ9 (the Observer interface shape); C1's DO then does not build it again.

- `kaal-tests observe <guid> [<package-dir>]` finds the Case with that guid, runs it and prints `{ "schema": "kaal-tests/observer@1", "cases": { "<guid>": "GREEN" | "RED" | "UNKNOWN" }, "execution": { "<guid>": "succeeded" | "failed" | "not-run" }, "complete": true | false }`.
- **Two facts, apart.** A Test Case defines verification, the Test Runner executes it, and the Observer reports both: the verification outcome (`cases`) and the execution outcome (`execution`). An assertion failure alone is a successful execution with verification RED. A crash is a failed execution: verification is UNKNOWN if no reliable result was observed, and RED if an assertion failure was already observed. Completeness stays separate, and a failed execution is kept explicitly, not only as `complete` false. CONTROLS judges both.
- A Case that is absent, did not load or was skipped is UNKNOWN. A crash is a failed execution: UNKNOWN if no reliable result was observed, RED if an assertion failure was already observed (see above). Verification is never GREEN without a reliable result, and UNKNOWN never means GREEN.
- The report holds facts only: no verdict, no readiness, no judgement. CONTROLS judges.
- The report JSON is the contract, so a consumer imports nothing from TESTS. One possible composition: the consumer runs `observe` and hands the report to its Case, reading a missing report as UNKNOWN. That is the consumer's choice, not TESTS'. TESTS itself never reports UNKNOWN as GREEN.

## What this Change contains

- REQ14 and its target Case TC49 (fixture Cases: passing, failing, throwing, fail-then-crash, early exit and an unknown guid).
- [G1](gaps/G1-observe-a-case-by-guid.md) (target REQ14) and its change Case TC50. Both are RED today.
- No blocks: it waits on no supplier.

## Out of scope

Discovery, the tracer and the rest of the report (C1). Changing the consumers' block Cases to read the report (their own Changes). The DO waits for CPO approval.

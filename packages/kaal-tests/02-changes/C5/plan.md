# PLAN - kaal-tests: observe a Case by guid, and the versioned Observer report

## Why

A consumer should not have to run or parse a Case itself. TESTS supplies the observation, and the consumer chooses how to pipe and interpret it. Today a block Case runs a supplier's Case itself, and the Case standard (C4, REQ13) says a Case does not execute or read another Case. This Change supplies the path that needs no Case to run another: `kaal-tests observe <guid>` and one versioned report. Any consumer (Engineering, CI, CONTROLS, GUARDS) may use it; what it runs, how it passes the report on and how it reads the result are its own choice.

## Move: current to intended

One requirement in the enduring solution, REQ14, with its target Case TC49. It pulls forward the observation half of C1's REQ9 (the Observer interface shape); C1's DO then does not build it again.

- `kaal-tests observe <guid> [<package-dir>]` finds the Case with that guid, runs it and prints `{ "schema": "kaal-tests/observer@1", "cases": { "<guid>": "GREEN" | "RED" | "UNKNOWN" }, "execution": { "<guid>": "succeeded" | "failed" | "not-run" }, "complete": true | false }`.
- **Two facts, apart.** A Test Case defines verification, the Test Runner executes it, and the Observer reports both: the verification outcome (`cases`) and the execution outcome (`execution`). An assertion failure alone is a successful execution with verification RED. A crash is a failed execution: verification is UNKNOWN if no reliable result was observed, and RED if an assertion failure was already observed. Completeness stays separate, and a failed execution is kept explicitly, not only as `complete` false. CONTROLS judges both.
- A Case that is absent, did not load or was skipped is UNKNOWN. A crash is a failed execution: UNKNOWN if no reliable result was observed, RED if an assertion failure was already observed (see above). Verification is never GREEN without a reliable result, and UNKNOWN never means GREEN.
- The report holds facts only: no verdict, no readiness, no judgement. CONTROLS judges.
- The report JSON is the contract, so a consumer imports nothing from TESTS. One possible composition: the consumer runs `observe` and hands the report to its Case, reading a missing report as UNKNOWN. That is the consumer's choice, not TESTS'. TESTS itself never reports UNKNOWN as GREEN.

## Amendment: the Observer also reads run records

Proving that a run happened and what it showed needs the retained record of that run (a TR, such as an eval `run.json` or a CI record). The Observer reads it and reports it in the same versioned report, as facts only (REQ15, target Case TC51): `kaal-tests observe --record <file>`. The report gains a `runs` section: for a readable record, `status: read` and `facts` copied from the record (its `rehearsal`, `runtime` and, per arm, its score and `suitePassing`) with the per-file outcomes and completeness read from the arm's own report (`evidence: observed`), or `evidence: absent` and no outcomes when that report is missing; otherwise `status: unknown` with `reason` `missing`, `unreadable` or `foreign`. TC51 asserts those observed outcomes and the absent-evidence case, not only the run's identity. The existing record-reading evidence Cases are not retired until this observation is available and equivalent. Analysing runs is one script in TESTS, not one implementation per package. No Case reads a saved record, and the record format is checked on fixtures. A missing, unreadable or foreign record is UNKNOWN, never GREEN. CONTROLS or the consumer judges the report. The packages' own record-reading Cases (REVIEWS INT1, HOSTS T1, TESTS G3) are retired by their owners only once this observation is available and equivalent, and are not edited here. PLAN only: the DO waits for approval.

**Amendment (CPO review of the DO):** a pass beside a skipped or todo test is UNKNOWN and never GREEN (TC49 gains a fixture), and a run record is `complete` only when it has arms, every arm's evidence is observed and every file result is complete, so an incomplete result, an arm with no file results, an absent arm or empty arms is not complete (TC51 covers it). Outcome, execution and completeness stay independent.

## What this Change contains

- REQ14 and its target Case TC49 (fixture Cases: passing, failing, throwing, fail-then-crash, early exit and an unknown guid).
- REQ15 and its target Case TC51 (fixture run records: good, missing, unreadable, foreign). RED today.
- [G2](gaps/G2-observe-a-run-record.md) (target REQ15) and its change Case TC52, RED today.
- [G1](gaps/G1-observe-a-case-by-guid.md) (target REQ14) and its change Case TC50. Both are RED today.
- No blocks: it waits on no supplier.

## Out of scope

Discovery, the tracer and the rest of the report (C1). Changing the consumers' block Cases to read the report (their own Changes). The DO waits for CPO approval.

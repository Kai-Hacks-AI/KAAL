# PLAN - kaal-tests: observe a Case by guid, and the versioned Observer report

## Why

A consumer should never run or parse a Case itself. Engineering, as the consumer, asks TESTS to observe a Case and reads the report JSON. Today a block Case runs a supplier's Case itself, by guid, under the narrow exception named in C4 (REQ13). This Change gives the consumer the other path: `kaal-tests observe <guid>` and one versioned report. The same pattern serves CI, CONTROLS and GUARDS.

## Move: current to intended

One requirement in the enduring solution, REQ14, with its target Case TC49. It pulls forward the observation half of C1's REQ9 (the Observer interface shape); C1's DO then does not build it again.

- `kaal-tests observe <guid> [<package-dir>]` finds the Case with that guid, runs it and prints `{ "schema": "kaal-tests/observer@1", "cases": { "<guid>": "GREEN" | "RED" | "UNKNOWN" }, "complete": true | false }`.
- A Case that is absent, did not load, crashed or was skipped is UNKNOWN, never GREEN or RED. UNKNOWN never means GREEN.
- The report holds facts only: no verdict, no readiness, no judgement. CONTROLS judges.
- The report JSON is the contract. A consumer imports nothing from TESTS. It runs `observe` itself and passes the report to its Case by a declared argument or environment path, and a missing report is UNKNOWN.

## What this Change contains

- REQ14 and its target Case TC49 (fixture Cases: passing, failing, throwing, and an unknown guid).
- [G1](gaps/G1-observe-a-case-by-guid.md) (target REQ14) and its change Case TC50. Both are RED today.
- No blocks: it waits on no supplier.

## Out of scope

Discovery, the tracer and the rest of the report (C1). Changing the consumers' block Cases to read the report (their own Changes). The DO waits for CPO approval.

---
id: GAP1
guid: 3d2ec9d5-2b9e-4a1b-ba97-e85506e4134d
targets: [1d15b229-3917-447c-b202-b522618b2dcf]
---

# GAP1 - exit codes

**Targets:** REQ1

**Current (main):** The package does not exist. KAAL has no shared result contract: CONTROLS (#3988) and GUARDS (#3983) would each define exit codes and result shapes, and TESTS `observe` has its own.

**Target:** Exit codes are fixed: 0 PASS, 1 FAIL, 2 UNKNOWN, 3 execution failed. A deterministic result maps to exactly one code, and a result whose status SHARES does not recognise maps to 3, never to 0 or 1. The library exposes the mapping as `exitCodeOf(result)` and its inverse as `outcomeOfExit(code)`, which maps any integer to exactly one of `PASS`, `FAIL`, `UNKNOWN` or `FAILED` (execution failed); every code other than 0, 1 and 2 is `FAILED`, never `PASS` or `FAIL`. From the code alone, 0 reads as `PASS`; the result's `kind` tells a completed judgement apart.

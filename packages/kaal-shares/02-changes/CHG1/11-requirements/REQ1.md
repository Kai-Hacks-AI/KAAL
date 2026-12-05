---
id: REQ1
guid: 1d15b229-3917-447c-b202-b522618b2dcf
---

Exit codes are fixed: 0 PASS, 1 FAIL, 2 UNKNOWN, 3 execution failed. A deterministic result maps to exactly one code, and a result whose status SHARES does not recognise maps to 3, never to 0 or 1. The library exposes the mapping as `exitCodeOf(result)` and its inverse as `outcomeOfExit(code)`, which maps any integer to exactly one of `PASS`, `FAIL`, `UNKNOWN` or `FAILED` (execution failed); every code other than 0, 1 and 2 is `FAILED`, never `PASS` or `FAIL`. From the code alone, 0 reads as `PASS`; the result's `kind` tells a completed judgement apart.

**Verified by:** the exit-code mapping, through the library's public entry only (`test-cases/REQ1-exit_codes.test.ts`).

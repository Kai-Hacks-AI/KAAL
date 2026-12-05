---
id: REQ1
guid: 1d15b229-3917-447c-b202-b522618b2dcf
---

Exit codes are fixed: 0 PASS, 1 FAIL, 2 UNKNOWN, 3 execution failed. A deterministic result maps to exactly one code, and a result whose status SHARES does not recognise maps to 3, never to 0 or 1. The library exposes the mapping as `exitCodeOf(result)` and `exitCodeOf` returns 3 for anything that is not a conforming result. An exit code alone cannot say PASS, because a completed judgement also exits 0, so the inverse is `outcomeOfExit(code, kind)` and needs the kind. For `deterministic`, it maps any integer to exactly one of `PASS` (0), `FAIL` (1), `UNKNOWN` (2) or `FAILED` (execution failed, every other code); for `judgement`, 0 is `COMPLETED` and every other code is `FAILED`. Without a recognised kind every code is `FAILED`, never `PASS`.

**Verified by:** the exit-code mapping, through the library's public entry only (`test-cases/REQ1-exit_codes.test.ts`).

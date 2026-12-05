---
id: REQ4
guid: 35b84582-1272-4c62-a66e-80bfd5cb39c8
---

`kaal-shares check <result.json> [--exit <code>]` checks that a result conforms to the envelope and, when `--exit` is given, that the exit code a command returned is the one the result requires. It is itself a SHARES result: `PASS` when conforming, `FAIL` when readable but not conforming (for example a completed judgement without a conclusion, a failed execution that carries an outcome, an unrecognised kind or malformed diagnostics) or the code differs, `UNKNOWN` when the file is missing or unreadable, execution failed (3) on wrong usage. Unknown extra fields are ignored.

**Verified by:** the packaged `kaal-shares check` only (`test-cases/REQ4-conformance_check.test.ts`).

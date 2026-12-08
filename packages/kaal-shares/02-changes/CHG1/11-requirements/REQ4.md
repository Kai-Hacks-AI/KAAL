---
id: REQ4
guid: 35b84582-1272-4c62-a66e-80bfd5cb39c8
---

`kaal-shares verify result [--exit <code>]` checks that one result, read from standard input, conforms to the envelope and, when `--exit` is given, that the exit code a command returned is the one the result requires. It is itself a SHARES result: `PASS` when conforming, `FAIL` when readable but not conforming (for example a completed judgement without a conclusion, an `ERROR` execution that carries an outcome, an unrecognised kind or malformed diagnostics) or the code differs, `UNKNOWN` when standard input is empty or unreadable, `ERROR` (3) on wrong usage, a file argument included. (Standard input: REQ14; the verb `verify`: REQ19, CHG4.) Unknown extra fields are ignored.

**Verified by:** the packaged `kaal-shares verify result` only (`test-cases/REQ4-conformance_check.test.ts`).

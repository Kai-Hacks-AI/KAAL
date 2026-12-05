---
id: REQ2
guid: 173f5b22-273c-4287-8654-4fe94c1f111a
---

A result is one JSON object with `schema` (`kaal-shares/result@1`), `tool`, `kind` (`deterministic` or `judgement`), `execution` (`completed` or `failed`, the tool ran or did not), for a deterministic result `outcome` (`PASS`, `FAIL` or `UNKNOWN`, the evidence outcome) and `diagnostics` (a list of `{code, message}`, for people and never decisive). Execution status, evidence outcome and judgement conclusion are separate fields and are never merged. A command prints exactly one result as the last line of stdout. The library builds it with `createResult(input)` and prints it with `serialize(result)`.

**Verified by:** the envelope built and serialised by the library (`test-cases/REQ2-result_envelope.test.ts`).

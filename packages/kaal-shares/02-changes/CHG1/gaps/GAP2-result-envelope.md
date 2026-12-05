---
id: GAP2
guid: efbf3c46-87f1-4140-b825-2ea75514f3a3
targets: [173f5b22-273c-4287-8654-4fe94c1f111a]
---

# GAP2 - result envelope

**Targets:** REQ2

**Current (main):** The package does not exist. KAAL has no shared result contract: CONTROLS (#3988) and GUARDS (#3983) would each define exit codes and result shapes, and TESTS `observe` has its own.

**Target:** A result is one JSON object with `schema` (`kaal-shares/result@1`), `tool`, `kind` (`deterministic` or `judgement`), `execution` (`COMPLETED` or `ERROR`: the tool ran, or hit an execution error), for a deterministic result `outcome` (`PASS`, `FAIL` or `UNKNOWN`, the evidence outcome) and `diagnostics` (required: a list of `{code, message}`, empty when there is nothing to say; for people and never decisive). `outcome` is exactly one of the three strings and is never coerced from another value, such as a list. Execution status, evidence outcome and judgement conclusion are separate fields and are never merged. Capability-specific evidence travels unchanged: a result may carry `detail`, an opaque object owned by the producing capability, which SHARES never reads, rewrites or drops, and unknown extra fields never break conformance. SHARES does not replace report formats such as `kaal-tests/observer@1`; they stay as they are and can ride in `detail`, so existing pipelines keep working. A command prints exactly one result as the last line of stdout. The library builds it with `createResult(input)` and prints it with `serialize(result)`.

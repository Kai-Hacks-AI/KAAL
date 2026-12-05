---
id: GAP2
guid: efbf3c46-87f1-4140-b825-2ea75514f3a3
targets: [173f5b22-273c-4287-8654-4fe94c1f111a]
---

# GAP2 - result envelope

**Targets:** REQ2

**Current (main):** The package does not exist. KAAL has no shared result contract: CONTROLS (#3988) and GUARDS (#3983) would each define exit codes and result shapes, and TESTS `observe` has its own.

**Target:** A result is one JSON object with `schema` (`kaal-shares/result@1`), `tool`, `kind` (`deterministic` or `judgement`), `execution` (`completed` or `failed`, the tool ran or did not), for a deterministic result `outcome` (`PASS`, `FAIL` or `UNKNOWN`, the evidence outcome) and `diagnostics` (a list of `{code, message}`, for people and never decisive). Execution status, evidence outcome and judgement conclusion are separate fields and are never merged. A command prints exactly one result as the last line of stdout. The library builds it with `createResult(input)` and prints it with `serialize(result)`.

---
id: GAP5
guid: 6831e065-ca14-426b-8184-b6aa4a7b2e65
targets: [66c0c9c8-fa6d-4504-b2b0-ed0cb38db55c]
---

# GAP5 - judgement without authority

**Targets:** REQ5

**Current (main):** The package does not exist. KAAL has no shared result contract: CONTROLS (#3988) and GUARDS (#3983) would each define exit codes and result shapes, and TESTS `observe` has its own.

**Target:** A `judgement` result (for example from REVIEWS) carries a `conclusion` the reviewer chose and no `outcome`. A completed judgement must carry a non-empty `conclusion`; `createResult` turns one without it into a failed execution with a diagnostic, and `exitCodeOf` gives 3 for it. A completed judgement exits 0 and a failed one exits 3. Exit 0 then means only that the judgement completed, never PASS: the result is `kind: judgement` with no `outcome`, and a consumer reads `kind` to tell the two apart. SHARES gives a judgement no PASS or FAIL authority, and the consumer decides what the conclusion means.

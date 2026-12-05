---
id: GAP3
guid: 3fdfa8a8-fcfd-471a-9d98-9a0902f90088
targets: [d5406ef9-1b57-4d30-8b10-2f63c85fa737]
---

# GAP3 - inconclusive evidence

**Targets:** REQ3

**Current (main):** The package does not exist. KAAL has no shared result contract: CONTROLS (#3988) and GUARDS (#3983) would each define exit codes and result shapes, and TESTS `observe` has its own.

**Target:** SHARES does not decide whether domain evidence is valid or complete; the producing capability owns that and declares it in `evidence`. Evidence the capability declares invalid or incomplete never yields a conclusive outcome: `createResult` turns a requested `PASS` or `FAIL` into `UNKNOWN` and adds a diagnostic that names why. `UNKNOWN` is never converted into `PASS` or `FAIL`, and a failed execution carries no outcome.

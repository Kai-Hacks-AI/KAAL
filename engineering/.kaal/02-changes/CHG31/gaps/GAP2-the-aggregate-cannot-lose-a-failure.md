---
id: GAP2
guid: cfd71420-8cd7-4591-8fee-ff029ec40c80
---

# GAP2 - the cross-package report could lose a failed or missing result

**Current (collector):** nothing aggregates release reports; the PLAN states the cross-package row but not what it does with a script that fails, writes no result, or writes one that disagrees with its exit status.

**Target:** the aggregate row can never turn a failed, missing, malformed or inconsistent package result into PASS.

A declaration only: no status and no Case pointer.

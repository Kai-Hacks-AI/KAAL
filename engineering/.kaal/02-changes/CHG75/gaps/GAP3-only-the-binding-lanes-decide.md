---
id: GAP3
guid: 434be0e2-9a82-47c3-bbca-ee357fc2890d
---

# GAP3 - only the binding lanes decide, and the summary names every lane

**Current (main):** no aggregate row `verify hosts` exists.

**Target:** the aggregate step, run with fake lane results, gives PASS (exit 0) when the bound lane succeeded, FAIL when it failed, and UNKNOWN (non-zero) when it was skipped or has no result; an advisory lane that failed or was skipped never changes the verdict; an empty binding means `proto`; and the summary names every lane (ran or skipped), the flag that decided it and each outcome. A `latest` lane without an artifact is UNKNOWN and never PASS.

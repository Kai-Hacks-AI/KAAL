---
id: GAP6
guid: 706b578e-1fe6-4d93-91df-50974a708985
targets: [9d2e2e7e-9dbe-4ecf-b4bc-08ba30a350fc]
---

# GAP6 - independence

**Targets:** REQ6

**Current (main):** The package does not exist. KAAL has no shared result contract: CONTROLS (#3988) and GUARDS (#3983) would each define exit codes and result shapes, and TESTS `observe` has its own.

**Target:** SHARES is consumer-agnostic and independent: it imports no KAAL capability package, contains no OS-specific implementation, uses no Git or GitHub, and has no runtime dependency. It never runs another command.

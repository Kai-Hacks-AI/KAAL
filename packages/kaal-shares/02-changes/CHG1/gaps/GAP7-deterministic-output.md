---
id: GAP7
guid: 1d9ccb60-b84f-49ac-8e58-c5d1cb226de3
targets: [03a1e408-73d7-43cf-95cb-65959ae35dee]
---

# GAP7 - deterministic output

**Targets:** NFR1

**Current (main):** The package does not exist. KAAL has no shared result contract: CONTROLS (#3988) and GUARDS (#3983) would each define exit codes and result shapes, and TESTS `observe` has its own.

**Target:** The same input always yields the same result bytes: no timestamps, no paths of the machine, no randomness, and a fixed key order.

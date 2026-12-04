---
id: G2
guid: 19280481-e839-419f-afda-c174fb8aca5b
case: [58cdda1f-7545-4c73-b551-f90919270192]
---

# G2 - the conformance Cases cannot run from node_modules

**Serves:** NFR1

**Current (main):** There is no `dist`. The Cases are `.ts` in `11-requirements/test-cases`, which Node does not strip once installed under `node_modules`.

**Target:** The Cases and the fixture ship as compiled `.js` in `dist`, so a consumer's Observer runs them against its own `02-changes`.

**RED Case:** the change-only [B1 Case](../blocks/B1-build-to-dist.test.ts). Closing G2 is the DO of this capability once B1 is met.

**Blocked by:** B1

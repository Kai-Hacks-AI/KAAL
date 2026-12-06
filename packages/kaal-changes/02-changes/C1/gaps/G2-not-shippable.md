---
id: G2
guid: 635b40e1-2aec-48f0-bea4-dd9c193d64fd
targets: [e26bb82d-8bd8-4ee9-8462-e3b7ee651ab4]
---

# G2 - the conformance Cases cannot run from node_modules

**Current (main):** There is no `dist`. The Cases are `.ts` in `10-intent` and `11-requirements`, which Node does not strip once installed under `node_modules`.

**Target:** The Cases and the fixture ship as compiled `.js` in `dist`, so a consumer's Observer runs them against its own package.

**Blocked by:** B1

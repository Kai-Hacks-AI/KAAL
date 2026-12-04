---
id: G2
guid: 19280481-e839-419f-afda-c174fb8aca5b
---

# G2 - the conformance Cases cannot run from node_modules

**Current:** There is no `dist`. The Cases are `.ts`, which Node does not strip once installed under `node_modules`.

**Target:** The Cases and their fixture ship as compiled `.js` in `dist`, so a consumer's Observer runs them against its own package.

**Targets:** NFR1

A declaration only: no status and no Case pointer. The Case that closes it verifies this gap by guid and carries the pass criterion.

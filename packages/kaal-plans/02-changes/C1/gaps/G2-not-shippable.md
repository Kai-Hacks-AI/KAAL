---
id: G2
guid: 19280481-e839-419f-afda-c174fb8aca5b
targets: [3a32fe18-bea0-4e15-a458-438cc3042e3b]
---

# G2 - the conformance Cases cannot run from node_modules

**Current:** There is no `dist`. The Cases are `.ts`, which Node does not strip once installed under `node_modules`.

**Target:** The Cases and their fixture ship as compiled `.js` in `dist`, so a consumer's Observer runs them against its own package.

A declaration only: no status and no Case pointer. It is open while a target Case for its targets is RED, plus any change Case that verifies it.

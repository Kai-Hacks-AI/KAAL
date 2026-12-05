---
id: GAP3
guid: 6dc72916-f18a-4cd0-b9b9-acba62eaae5b
targets: [0adf0dd6-3ebd-432e-81a1-7cc6f1501811]
---

# GAP3 - The kaal-hosts commands follow no shared command contract

**Current:** The CHG2 commands print plain text or one ad hoc JSON object, have no help, and use exit codes of their own.

**Target:** Every kaal-hosts command prints one result in the shared shape, exits 0, 1, 2 or 3 as REQ6 states, and answers help.

A declaration only: no status and no Case pointer.

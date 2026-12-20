---
id: GAP2
guid: bf3a9d7e-2e0b-4a84-9336-04fdbee19513
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP2 - a SYNC cannot be told from main

**Current:** `route` knows only branch names; a SYNC head such as `claude/x-sync` is not `main`, so the SYNC route can never apply.

**Target:** REQ3 amended: `route --sync` (a fact passed in by the consumer) makes the delivery's source `main` for the hop and is recorded in the result; without it nothing changes.

A declaration only: no status and no Case pointer.

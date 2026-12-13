---
id: GAP4
guid: e9de2236-8b3b-4d90-b667-10d35e65d7ec
---

# GAP4 - Confirm is bound to the actual successful handoff run, not to a supplied record

**Current (main):** Confirm binds to a staging run (a successful run of this workflow on main) whose artifact it downloads.

**Target:** for a handed-off package, Confirm takes the id of the handoff run and refuses unless that run is a successful run of this workflow on main in handoff mode; the record it compares is the artifact of that run, downloaded by run id, and the record's own run id must equal the supplied one. A hand-supplied `handoff.json` is never accepted. A run that cannot be read is UNKNOWN.

A declaration only: no status and no Test Case pointer.

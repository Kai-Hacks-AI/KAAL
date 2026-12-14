---
id: GAP4
guid: 2258a195-eeb0-45d9-9f93-242d908473a4
---

# GAP4 - the verdict stays the package's; the per-path detail goes to the log

**Current (main):** one value feeds the summary line and the `result` output; there is no per-path view.

**Target:** the summary explains and never decides: verdict line, exit status and refusal reasons are exactly the package's, UNKNOWN and ERROR get no table; per-path detail (path, route, verdict) is written to the job log (standard error), never into the table; the `result` output gains `routes` and `ungoverned` from the same value as the summary.

A declaration only: no status and no Test Case pointer.

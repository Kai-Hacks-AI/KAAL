---
id: GAP6
guid: d2a95bd7-c4ee-4de8-9f65-e04559fe7ca0
---

# GAP6 - an operational failure is UNKNOWN and never blocks

**Current (main):** no hint exists; the first reader exits non-zero when `node` is missing.

**Target:** when the reader cannot run, or fails inside, the script prints `hint: UNKNOWN (the reader could not run)` and exits 0; non-zero is only a usage error.

A declaration only: no status and no Test Case pointer.

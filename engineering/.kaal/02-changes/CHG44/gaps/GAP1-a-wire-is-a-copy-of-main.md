---
id: GAP1
guid: 3b8ead7b-29d1-4696-9d98-a800675482e7
---

# GAP1 - nothing checks that a WIRE brings nothing new

**Current (main):** a pull request from a `wire/*` branch passes `route` whatever it contains; only a manual review compares it with main.

**Target:** a row `wire` passes a `wire/*` delivery only when every file it adds or modifies is a byte copy, with the same mode, of a file on the tip of main, and names the source of each.

A declaration only: no status and no Test Case pointer.

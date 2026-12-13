---
id: GAP5
guid: e84abdbc-38dc-4807-8691-dedddc807731
---

# GAP5 - equivalent routes are one group

**Current (main):** the summary groups paths by the raw route JSON, so the same set of route lines in another order, or with a repeated line, is shown as a second route and a failing delivery is told to split.

**Target:** paths whose routes are the same set of lines are one group, on PASS and on FAIL, whatever the order or repetition of the lines in their configs; a different set is another group; the route is shown once, deduplicated and sorted; the verdict, exit and reasons stay the package's.

A declaration only: no status and no Test Case pointer.

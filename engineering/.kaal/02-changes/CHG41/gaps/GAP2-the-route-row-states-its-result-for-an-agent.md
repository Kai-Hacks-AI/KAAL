---
id: GAP2
guid: f614d56e-fb8d-4b3b-9719-bf67a3fd289b
---

# GAP2 - the route row states its result for a person only

**Current (CHG41 DO, unmerged):** the row writes one line to the job summary and no job output, so an agent cannot read the verdict.

**Target:** the row states its result for a person (job summary) and for an agent (job output `result`, JSON) from one value, on every path including FAIL, UNKNOWN and ERROR (CHG26 items 6 and 7).

A declaration only: no status and no Test Case pointer.

---
id: GAP2
guid: 4fab1572-c693-49b8-bc14-8baf42861389
---

# GAP2 - the known list is derived and the row judges against it

**Current (main):** `observe engineering standard` (today `verify engineering standard` until CHG69 is wired) fails when any Case is red, so a known and declared red is indistinguishable from a regression.

**Target:** The row runs the Cases of the standard folder and of the defects folder, one file at a time, and derives the known list: a Case is known when its `verifies` holds the guid of a defect that is open (its record is in the defects folder). There is no declared list. Outcome: every red Case known and every Case on an open defect red = PASS, with the known reds reported; a Case on an open defect that is green = FAIL; a red Case that is not known = FAIL; a missing count, a missing conf key or a missing folder = ERROR, never PASS; nothing that could not be run is PASS.

A declaration only: no status and no Test Case pointer.

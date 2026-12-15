---
id: GAP2
guid: 4fab1572-c693-49b8-bc14-8baf42861389
---

# GAP2 - the known list is derived and the row judges against it

**Current (main):** `observe engineering standard` (today `verify engineering standard` until CHG69 is wired) fails when any Case is red, so a known and declared red is indistinguishable from a regression.

**Target:** The row runs the Cases of the standard folder and of the defects folder, one file at a time, and derives the known list from the open defects (their records are in the defects folder). A Case is **on** a defect when its `verifies` holds the defect's guid (the defect Case: it must stay RED while the defect is open). A Case is **under** a defect when its `verifies` holds a guid that the defect `affects` (a Case of the violated target, like TC725 under D1): it may be RED, and then it is known, reported as `via` the defect; if it is green nothing is said. There is no declared list and no exception. Outcome: every red Case known (on or under an open defect) and every Case **on** an open defect red = PASS, with the known reds reported; a Case on an open defect that is green = FAIL; a red Case that is neither on nor under an open defect = FAIL; a missing count, a missing conf key or a missing folder = ERROR, never PASS; nothing that could not be run is PASS.

A declaration only: no status and no Test Case pointer.

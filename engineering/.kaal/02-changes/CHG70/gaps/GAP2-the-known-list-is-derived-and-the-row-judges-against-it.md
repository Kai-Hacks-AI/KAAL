---
id: GAP2
guid: 4fab1572-c693-49b8-bc14-8baf42861389
---

# GAP2 - the known list is derived and the row judges against it

**Current (main):** `observe engineering standard` (today `verify engineering standard` until CHG69 is wired) fails when any Case is red, so a known and declared red is indistinguishable from a regression.

**Target:** The row runs the Cases of the standard folder and of the defects folder one file at a time and derives the known list from the open defects (their records are in the defects folder): a Case is **known** when its `verifies` holds the guid of an open defect. There is no declared list, no exception and no finding-level machinery: the unit is the Case and the link is a guid. The Cases that verify the same target (STD1: the Cases that verify it, and the Cases that verify a defect whose record `affects` it) are one **suite**; the row reports each Case and the suite as a whole. Suite outcome: every Case of the target green and every defect Case red = **PASS with known defect** (never an unqualified PASS; the result carries `outcome: PASS` for the gate and `qualified` with the defects); a Case that verifies the target red = FAIL (a new violation outside the isolated known defect); a defect Case green = FAIL until the defect is closed; a missing conf key or folder, or no count = ERROR; nothing that could not be run is PASS.

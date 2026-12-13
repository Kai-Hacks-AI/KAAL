---
id: GAP7
guid: 9a63c9e4-b9de-4af3-bc1c-6e25b20d4c2a
---

# GAP7 - the commit relation FAIL or UNKNOWN reaches the overall Confirm verdict

**Current (main):** Confirm has no relation step.

**Target:** the relation step may continue so its output is visible, but a later step that always runs reads its outcome and fails the job unless it is `success`: FAIL and UNKNOWN (including a skipped or missing outcome) fail Confirm, a relation never reads as PASS when it could not be established. An empty provenance commit (until HOSTS supplies it) therefore fails Confirm as UNKNOWN, visibly.

A declaration only: no status and no Test Case pointer.

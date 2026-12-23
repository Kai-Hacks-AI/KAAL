---
id: GAP1
guid: 6376f5be-57af-4031-bd61-0996212ffb6d
---

# GAP1 - the helper turns a lane's UNKNOWN into FAIL

**Current (main):** `derive-verdict.sh` reads only GitHub's job result per lane, so a lane that finished UNKNOWN and exited non-zero arrives as `failure` and the verdict is FAIL.

**Target:** a pair may carry the lane's own outcome (`<lane>=<result>/<OUTCOME>`); a failed lane whose outcome is UNKNOWN or ERROR gives UNKNOWN, and every result without an outcome behaves as before.

A declaration only: no status and no Test Case pointer.

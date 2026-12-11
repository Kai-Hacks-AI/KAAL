---
id: GAP1
guid: 594a90e2-6a95-4ca5-866d-9adca4c2ef11
---

# GAP1 - a branch behind main reads as a HOSTS change

**Current (main):** the identify row of KAAL hosts diffs the base tip against the head, so files that main gained and the branch lacks count as changed.

**Target:** the identify row lists only what the pull request changed since it left the base, and every row verifies the pull request merged onto the current base (the merge queue's commit in the queue), not the bare head.

A declaration only: no status and no Case pointer.

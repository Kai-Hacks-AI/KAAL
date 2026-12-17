---
id: GAP1
guid: b9288f18-d633-4a5f-a090-65e3e04cdf75
---

# GAP1 - the workflow is a tree of three roots

**Current (main):** the source workflow is a flat list of rows under `identify engineering impact`.

**Target:** exactly three root jobs (`plan engineering`, `change engineering`, `observe engineering`) with no `needs`, and every other job `needs` its root (directly), so a skipped root skips its rows. No row is left hanging under another row's name.

A declaration only: no status and no Test Case pointer.

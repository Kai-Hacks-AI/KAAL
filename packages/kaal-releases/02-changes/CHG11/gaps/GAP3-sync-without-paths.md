---
id: GAP3
guid: 1fea8c14-c7fe-495b-b500-2a6c3f5a177d
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP3 - a SYNC that changes no path answers UNKNOWN

**Current:** `route` with no path is UNKNOWN (`NO_PATHS`), also for `--sync`, so a collector that main has not moved past can never pass its SYNC.

**Target:** REQ3 amended: with `--sync`, no path is PASS with an empty `detail.paths`; without `--sync` it stays UNKNOWN.

A declaration only: no status and no Case pointer.

---
id: GAP1
guid: 0f3d7b4c-6a29-4e81-b5c3-92a1d8e60f47
---

# GAP1 - the guides check depends on SHARES, PACKAGES and TESTS and judges no Skill in its place

**Current (main):** one job places SHARES from the base commit and runs `kaal-tests`; no installed Skill is verified where it is installed.

**Target:** GUIDES verifies itself with its own scripts only, and each changed Skill is verified in `.kaal`, `.claude` and `.agents` by dynamic matrices, skipped when nothing changed there.

A declaration only: no status and no Case pointer.

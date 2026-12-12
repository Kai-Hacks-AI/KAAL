---
id: GAP1
guid: ccda6510-5ada-4fd1-b9cf-fee12f7d4387
---

# GAP1 - the pre-push hook asks TESTS and never turns a doubt into a pass

**Current (main):** no hook of the new approach exists; nothing asks TESTS before a push.

**Target:** `engineering/13-source/githooks/pre-push` verifies each affected package through the TESTS entry and exits 0 only when every verification exits 0; a failing verification blocks with exit 1; an UNKNOWN (entry not resolvable, a verification exiting 2 or 3, unreadable changed paths) blocks with exit 2; a push touching no package passes.

A declaration only: no status and no Test Case pointer.

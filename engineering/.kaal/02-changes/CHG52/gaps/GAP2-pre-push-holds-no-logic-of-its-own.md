---
id: GAP2
guid: 8b22c9e9-262f-47e8-a440-e6d8273bdd9e
---

# GAP2 - the pre-push hook holds no logic of its own

**Current (main):** no hook of the new approach exists.

**Target:** the hook reaches TESTS only through `tests-bin.sh`, names no repository path into a package's sources, and runs no test runner directly; it passes the exit status of TESTS on.

A declaration only: no status and no Test Case pointer.

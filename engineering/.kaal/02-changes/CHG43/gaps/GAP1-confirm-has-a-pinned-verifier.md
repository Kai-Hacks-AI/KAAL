---
id: GAP1
guid: e0967b24-c402-49ca-a184-e149dac83948
---

# GAP1 - Confirm has no verifier from its consumer

**Current (main):** Engineering calls Confirm on the command line with no verifier; authenticity is never established, so Confirm cannot PASS.

**Target:** Engineering composes Confirm with a verifier that is an exactly pinned, lockfile-installed dependency, failing closed.

A declaration only: no status and no Test Case pointer.

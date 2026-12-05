---
id: GAP1
guid: 147f1116-08d1-4a70-8a20-97d6f8fb105e
targets: [1964bc4d-e5ec-46d2-aec1-f0ca73407e21]
---

# GAP1 - snapshot

**Targets:** REQ1

**Current (main):** The legacy Controls, the placement lane and the two release-management Cases are all in place; there is no snapshot, no `.old` folder, and the workspace and lock still carry the legacy package.

**Target:** A snapshot of the retirement scope is recorded in `snapshot.json`: the commit, an annotated tag name, the tree id and a SHA-256 digest of every file in scope (the legacy package, `engineering/placement` and the two release-management Cases). The inventory is exhaustive: it lists exactly the scope files of the tagged tree, no more and no fewer, and every digest matches the original blob.

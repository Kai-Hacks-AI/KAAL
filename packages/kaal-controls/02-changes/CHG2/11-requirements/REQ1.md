---
id: REQ1
guid: 1964bc4d-e5ec-46d2-aec1-f0ca73407e21
---

A snapshot of the retirement scope is recorded in `snapshot.json`: the commit, an annotated tag name, the tree id and a SHA-256 digest of every file in scope (the legacy package, `engineering/placement` and the two release-management Cases). The inventory is exhaustive: it lists exactly the scope files of the tagged tree, no more and no fewer, and every digest matches the original blob.

**Verified by:** `test-cases/REQ1-snapshot.test.ts`.

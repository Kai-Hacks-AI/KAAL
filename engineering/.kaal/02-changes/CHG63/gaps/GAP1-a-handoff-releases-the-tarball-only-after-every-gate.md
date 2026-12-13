---
id: GAP1
guid: c499ad41-ee19-4465-a498-d12433a92d2b
---

# GAP1 - a handoff run releases the verified tarball only after every gate has passed, and publishes nothing

**Current (main):** Today the workflow can only stage on npmjs through Ship. There is no way to obtain the verified tarball without a registry operation, so the first publication (rc.0, by hand) has no controlled artifact.

**Target:** The workflow has a third mode, `handoff`. It runs the same prepare job as stage (guard, release tag, tag protection, preflight, Pick, Pack, Ship verification) and a job that needs it uploads the exact packed tarball as an artifact, only when every earlier step passed. The handoff job holds no registry credential: no `id-token` permission, no `npm publish`, no `ship ... --registry`. A gate that is FAIL or UNKNOWN produces no tarball artifact.

A declaration only: no status and no Test Case pointer.

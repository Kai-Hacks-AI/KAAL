---
id: GAP2
guid: 8550cac4-63c5-4dd8-8249-a074506eaa50
targets: [a61259ff-51bf-4ca7-9ac4-f9160dd433ff]
---

# GAP2 - move

**Targets:** REQ2

**Current (main):** The legacy Controls occupy `packages/kaal-controls`; there is no snapshot, no `.old` folder and no retired register.

**Target:** The legacy content lives in `packages/kaal-controls.old` and its files match the snapshot digests; `packages/kaal-controls` keeps only `02-changes/` and `14-operations/release-readiness.md` besides LICENSE and the new package files.

---
id: GAP4
guid: b557955d-0e16-4bc3-97e7-79a992bf3302
targets: [f070f894-1e8a-45e1-a6e7-e344f0f0c73a]
---

# GAP4 - wiring

**Targets:** REQ4

**Current (main):** The legacy Controls, the placement lane and the two release-management Cases are all in place; there is no snapshot, no `.old` folder, and the workspace and lock still carry the legacy package.

**Target:** The wiring of the retired machinery is retired, not repaired: the `packages/kaal-controls` entry is gone from the root workspaces and from the lock (both entries), and the placement lane step is gone from root `test:engineering`.

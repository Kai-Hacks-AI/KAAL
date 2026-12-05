---
id: GAP5
guid: 91f28e79-4a35-4e13-a075-6c7fc3893ebc
targets: [16721285-a11d-4d53-9f3b-1300c0677757]
---

# GAP5 - recovery

**Targets:** REQ5

**Current (main):** The legacy Controls, the placement lane and the two release-management Cases are all in place; there is no snapshot, no `.old` folder, and the workspace and lock still carry the legacy package.

**Target:** Recovery works: the tagged tree, restored into a clean folder, reproduces every digest in `snapshot.json`, retired machinery and retained knowledge alike.

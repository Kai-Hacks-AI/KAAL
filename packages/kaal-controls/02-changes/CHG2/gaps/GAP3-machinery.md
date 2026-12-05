---
id: GAP3
guid: c65fc8a1-5aa0-484b-b446-c666190173a8
targets: [6d2373c9-c05f-4ab4-a49d-3d626606b2a3]
---

# GAP3 - machinery

**Targets:** REQ3

**Current (main):** The legacy Controls, the placement lane and the two release-management Cases are all in place; there is no snapshot, no `.old` folder, and the workspace and lock still carry the legacy package.

**Target:** The machinery is retired, not migrated: every file of the scope that is not knowledge (Cases, scripts, mutations, package.json, lane) is gone from the tree, and no executable or package manifest remains in `packages/kaal-controls.old`. Nothing is kept GREEN there. One interim exception: the scripts the live gates import (`packages/kaal-controls/skills/kaal-controls/scripts/`) stay in place unchanged until Engineering retires those gates.

---
id: REQ3
guid: 6d2373c9-c05f-4ab4-a49d-3d626606b2a3
---

The machinery is retired, not migrated: every file of the scope that is not knowledge (Cases, scripts, mutations, package.json, lane) is gone from the tree, and no executable or package manifest remains in `packages/kaal-controls.old`. Nothing is kept GREEN there. One interim exception: the scripts the live gates import (`packages/kaal-controls/skills/kaal-controls/scripts/`) stay in place unchanged until Engineering retires those gates.

**Verified by:** `test-cases/REQ3-machinery.test.ts`.

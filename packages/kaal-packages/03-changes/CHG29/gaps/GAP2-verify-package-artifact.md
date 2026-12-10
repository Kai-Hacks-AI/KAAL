---
id: GAP2
guid: 909b4c2b-ea2f-4505-97ee-8beea4006cd0
targets: [30276fbe-1026-4322-b549-ea36f4b3cfd7]
---

# GAP2 - a distributable artifact is verified on its own

**Current:** Pack checks the tarball it has just made against its own handoff. Nothing verifies a tarball without the source and the handoff that made it.

**Target:** `verify package artifact <artifact>` judges any package tarball from the tarball alone (identity, content, what it must not hold), names it with its integrity, exit 0, 1, 2 or 3, and initiates no delivery. Pack's tarball checks and this verb use the same code. A tarball that cannot be read is ERROR, an artifact whose rules cannot be judged is UNKNOWN.

Origin: Owner/CPO decision on #4625 (12-10). A declaration only: no status and no Case pointer.

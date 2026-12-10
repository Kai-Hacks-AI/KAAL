---
id: GAP1
guid: 3421046a-25bb-4493-a9f9-d0248f61179f
targets: [0ea8b099-915b-4181-9624-490b6db4294a]
---

# GAP1 - The package declares rc.0, not the rc.1 it is prepared for

**Current:** `package.json` and `package-lock.json` declare `0.0.1-rc.0`.

**Target:** Both declare `0.0.1-rc.1`, and the manifest and the lockfile agree.

A declaration only: no status and no Case pointer.

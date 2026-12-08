---
id: GAP1
guid: 4b215847-d353-4812-8189-027110785b72
---

# GAP1 - the guides workflow places the tarball's dist but not its Skill

**Current (main):** `kaal-guides.yml` copies `package/dist` from the SHARES tarball when present and nothing else, so after SHARES CHG4 the SHARES Cases find no built Skill.

**Target:** when the tarball holds no `dist/`, the workflow places the tarball root, its Skill included, as the package's `dist`.

A declaration only: no status and no Case pointer.

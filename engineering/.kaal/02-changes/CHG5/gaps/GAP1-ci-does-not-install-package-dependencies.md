---
id: GAP1
guid: 1edea3a3-4c5b-45d4-a817-d977e665df48
---

# GAP1 - CI does not install a package's own dependencies before verifying it

**Current (main):** The `KAAL tests` workflow installs the repository root only. A package that bundles a dependency (`packages/kaal-packages`, `packages/kaal-tests`) is verified without it, so its Cases come out RED or UNKNOWN for a reason that is the runner's.

**Target:** Each affected package is verified after its own locked dependencies are installed, scripts off, when it has a lockfile.

A declaration only: no status and no Case pointer.

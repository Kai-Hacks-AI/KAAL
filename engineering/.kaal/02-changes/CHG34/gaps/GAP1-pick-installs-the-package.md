---
id: GAP1
guid: dca1a9ab-4143-4196-b335-01372f9322ab
---

# GAP1 - Pick of kaal-releases runs without the package's own dependencies

**Current (main):** `kaal-releases.yml` installs the PACKAGES tool only; a bundled dependency is missing from the tarball and Pick says needs-fix.

**Target:** the package's own dependencies are installed before Pick, as in `kaal-guides.yml`.

A declaration only: no status and no Case pointer.

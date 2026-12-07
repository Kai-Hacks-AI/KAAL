---
id: GAP1
guid: ab2bb464-c560-4b50-8c62-e5df993fd582
---

# GAP1 - the package list comes from paths, not declarations

**Current (main):** affected packages are derived from changed paths; packages do not declare themselves.

**Target:** every workflow selects its own targets from the packages' own KAAL declaration (`kaal-packages list`, through one shared selection script), and no workflow names a package.

A declaration only: no status and no Case pointer.

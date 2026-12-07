---
id: GAP1
guid: ab2bb464-c560-4b50-8c62-e5df993fd582
---

# GAP1 - the package list comes from paths, not declarations

**Current (main):** affected packages are derived from changed paths; packages do not declare themselves.

**Target:** the list is read from the packages' own KAAL declaration (`kaal-packages list`), and the workflow names no package.

A declaration only: no status and no Case pointer.

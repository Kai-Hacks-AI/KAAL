---
id: GAP1
guid: 58a5b7c1-3214-4363-9c1c-416f78197f1d
---

# GAP1 - the three-OS run of kaal-hosts needs more than kaal-hosts

**Current (main):** the workflow verifies kaal-hosts through `kaal-tests`, with its dependencies and the package selection helper.

**Target:** one check per operating system runs the package's own install, build and test at the pull request head SHA, with no other package.

A declaration only: no status and no Case pointer.

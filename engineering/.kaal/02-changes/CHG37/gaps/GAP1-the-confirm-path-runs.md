---
id: GAP1
guid: 47a2db83-c6a9-49d1-9da0-744ec33e73ac
---

# GAP1 - the confirm path of the publishing workflow does not run

**Current (main):** the confirm job never installs the PACKAGES tool's dependencies, so PACKAGES Confirm cannot load and answers ERROR (run 48549115582). No Case ever ran the confirm path.

**Target:** the confirm job installs what the tool needs, and Confirm states PASS, FAIL or UNKNOWN from what the registry holds.

A declaration only: no status and no Case pointer.

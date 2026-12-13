---
id: GAP4
guid: 1fb8a283-fbbb-4235-9742-b6006f885b4d
---

# GAP4 - only what is touched is checked, and nothing fails

**Current (main):** no hint exists.

**Target:** nothing is run for a package or a source that no changed path touches, and a delivery that touches neither prints `hint: nothing to check (no package and no workflow source touched)`; every line is also written to the job summary; the exit status is 0 in every outcome except a usage error (1).

A declaration only: no status and no Test Case pointer.

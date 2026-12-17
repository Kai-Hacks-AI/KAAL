---
id: GAP5
guid: 451942ec-4b6d-4999-909e-c1ca5bcde81f
---

# GAP5 - versions are ordered as semantic versions

**Current (main):** no hint exists; the first reader compares prerelease identifiers as text.

**Target:** a prerelease identifier list is compared identifier by identifier, numeric ones as numbers (`rc.2` is older than `rc.10`), a release is newer than its prereleases, in the npm check and in the action check alike.

A declaration only: no status and no Test Case pointer.

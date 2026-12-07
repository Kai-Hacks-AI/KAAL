---
id: BLK12
guid: dd250f87-5197-4ddd-9ca7-6a98eb006e23
---

# BLK12 - Bind of tarball to tag

**Need:** The identity in the tarball equals the identity at the tagged commit.

**Why:** Source, tag and tarball are one release.

**Role:** PACKAGES

**Kind:** release

**Blocks:** CHG5

**Evidence today:** PACKAGES CHG10 plans `bind` (TC29) on its own collector; it is not on main, so its guid cannot be pinned yet. Finding F7.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.

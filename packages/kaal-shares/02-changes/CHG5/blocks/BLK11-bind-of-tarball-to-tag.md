---
id: BLK11
guid: ee0b8e53-c7c5-4ccf-834b-c5abfdd7d802
---

# BLK11 - Bind of tarball to tag

**Need:** The identity in the tarball equals the identity at the tagged commit.

**Why:** Source, tag and tarball are one release.

**Role:** PACKAGES

**Kind:** release

**Blocks:** CHG5

**Evidence today:** PACKAGES CHG10 plans `bind` (TC29) on its own collector; it is not on main, so its guid cannot be pinned yet. Finding F5.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.

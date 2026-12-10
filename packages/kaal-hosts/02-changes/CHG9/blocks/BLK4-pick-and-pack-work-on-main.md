---
id: BLK4
guid: f7e92dfe-da38-4bb2-b28e-7cdae7a27dc9
---

# BLK4 - Pick and Pack work on main

**Need:** Pick builds the declared TypeScript build repeatably and Pack carries the exact result, with its identity, into the tarball.

**Why:** The tarball that is published is what Pick and Pack produce.

**Role:** PACKAGES

**Kind:** product

**Blocks:** CHG9

**Evidence today:** PACKAGES TC8 (Pick), TC2 (Pack), TC20 (identity). HOSTS has been through a real Pick and Pack on Node 24 and its installed `kaal-hosts verify self` passes (CHG16 DO); that is local evidence, not an Observer report.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.

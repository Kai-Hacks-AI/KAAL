---
id: BLK3
guid: 930dbd84-8641-4201-9322-2598aa00b75a
---

# BLK3 - Pick and Pack work on main

**Need:** Pick builds the declared TypeScript build repeatably and Pack carries the exact result, with its identity, into the tarball.

**Why:** The tarball that is published is what Pick and Pack produce.

**Role:** PACKAGES

**Kind:** product

**Blocks:** CHG5

**Evidence today:** PACKAGES TC8 `6613a3c0-5e43-45cd-bcc3-b84180b6dac5` (Pick), TC2 `1b38d485-293b-4a9c-9e02-ae21ea1ba3b8` (Pack), TC20 `db04a36c-c43d-4195-a411-e3be309861c2` (identity) exist. SHARES has no runtime dependency. A build whose TypeScript lives only in the Skill folder is PACKAGES CHG18, which BLK2 (CHG4) needs; it is not repeated here.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.

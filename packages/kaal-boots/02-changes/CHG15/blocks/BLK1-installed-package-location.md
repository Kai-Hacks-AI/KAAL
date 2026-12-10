---
id: BLK1
guid: f0b49947-b69d-4022-8bd7-47a4d0ddbf6a
---

# BLK1 - HOSTS tells where an installed package's files are

**Need:** The same fact as CHG11's BLK2 (HOSTS rc.1, PLAN #4494): HOSTS locates a file or directory shipped by an installed npm package. One need, two Changes. Without it `init <package>` would read `node_modules` with BOOTS' own code, the abstraction HOSTS owns.

**Role:** HOSTS

**Kind:** product

**Blocks:** CHG15 (rc.1)

**Evidence today:** HOSTS has no such function on main: UNKNOWN.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.

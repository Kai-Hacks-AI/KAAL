---
id: BLK1
guid: bddf1de9-f457-483e-a724-8882c8a5e7ad
---

# BLK1 - HOSTS Cases GREEN on all three operating systems

**Need:** For the promotion commit, the rows `verify hosts` (the full package test on source), `verify GitHub (fake)` and `verify OS (Linux)`, `verify OS (Windows)`, `verify OS (macOS)` (the installed self test of the one prepared tarball, abstraction `os`) all completed and succeeded, shown by the check runs of that commit.

**Why:** The release rests on what HOSTS verifies on each operating system it abstracts.

**Role:** Engineering (wiring) with TESTS (evidence)

**Kind:** product

**Blocks:** CHG9

**Evidence today:** The rows come from Engineering's workflow (CHG25, source on its collector; the WIRE installs it). HOSTS carries its own lock file, `build` and `test` scripts (CHG14) and the installed self test (CHG16). The check runs of each row for the promotion commit are the evidence.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from the CI run of each operating system for the promotion commit.

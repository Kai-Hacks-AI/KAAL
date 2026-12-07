---
id: BLK1
guid: bddf1de9-f457-483e-a724-8882c8a5e7ad
---

# BLK1 - HOSTS Cases GREEN on all three operating systems

**Need:** Every target Case of HOSTS shows GREEN, succeeded and complete in the Observer report taken on Linux, Windows and macOS at the source revision.

**Why:** The release rests on what HOSTS verifies on each operating system it abstracts.

**Role:** Engineering (wiring) with TESTS (evidence)

**Kind:** product

**Blocks:** CHG9

**Evidence today:** HOSTS TC2, TC3, TC6, TC7, TC8, TC11, TC14, TC17 and TC20 exist. The three-OS workflow `KAAL hosts` (`verify OS`) runs them per operating system; the consumer merges the three reports and passes them in.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.

---
id: BLK1
guid: bddf1de9-f457-483e-a724-8882c8a5e7ad
---

# BLK1 - HOSTS Cases GREEN on all three operating systems

**Need:** Every Case of HOSTS, except the release blocks of this Change, passes under plain `node --test` on Linux, Windows and macOS for the promotion commit, shown by the CI run of each operating system for that commit.

**Why:** The release rests on what HOSTS verifies on each operating system it abstracts.

**Role:** Engineering (wiring) with TESTS (evidence)

**Kind:** product

**Blocks:** CHG9

**Evidence today:** The Cases of HOSTS exist (CHG9 Amendment 1: no fixed list). HOSTS carries its own lock file, `build` script and `test` script (CHG14), so a checkout of HOSTS alone runs them with `npm ci --ignore-scripts`, `npm run build` and `npm test`. The consumer, Engineering, runs that on each operating system for the promotion commit (its workflow CHG21); the run of each operating system is the evidence.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from the CI run of each operating system for the promotion commit.

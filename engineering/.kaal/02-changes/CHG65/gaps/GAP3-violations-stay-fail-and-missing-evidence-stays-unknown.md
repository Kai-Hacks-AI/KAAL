---
id: GAP3
guid: 91253116-01ad-4ecc-8bb9-2d0a301e6693
---

# GAP3 - violations stay FAIL, missing evidence stays UNKNOWN, drift is a violation

**Current (main):** a workflow that predates the standard is tolerated by a list in one Case, and a wired workflow that drifted from its source copy is not compared with it.

**Target:** a workflow that breaks a rule is a FAIL finding naming the item and the file, and the judge exits 1; nothing tolerates or hides it. A tree the judge cannot read (no workflows folder, no `standard.md`) is UNKNOWN, exit 2, never PASS. A wired workflow that differs from its source copy is a FAIL finding. Introducing this judgement is not enforcing it: it changes no file and gates nothing.

A declaration only: no status and no Test Case pointer.

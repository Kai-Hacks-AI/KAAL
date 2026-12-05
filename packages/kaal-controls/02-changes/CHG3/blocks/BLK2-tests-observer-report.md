---
id: BLK2
guid: eaa89cc0-b0e5-4a14-9c2c-12f3992647c7
from: TESTS
---

# BLK2 - tests observer report

**Need:** The Observer report: for each observed Case a GREEN, RED or UNKNOWN state, an execution fact and whether the run is complete.

**Why:** The planned-RED check judges a report and never runs a Case itself.

**The need, stated precisely:** `kaal-tests observe` prints `kaal-tests/observer@1` with `cases`, `execution` and `complete`, and no verdict.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence.

---
id: B5
guid: 021fee6a-8a49-4e20-b16d-6b4efbb8b71a
from: Observer
verifiedBy: [c4ccec92-3482-4630-bf8e-9357ad554deb]
---

# B5 - observe rows

**Need:** Something that reads an arm's report and a frozen key and gives each row as GREEN, RED or UNKNOWN (UNKNOWN when the row is missing from the report), and does the same for a package's own Cases.

**Why:** kaal-reviews must report observations, not make them (NFR1).

A block only declares the need. It carries no status and no evidence, and executes nothing itself (the Case standard, kaal-tests REQ13). It lists the supplier Case that verifies it in `verifiedBy`: TC38, which kaal-tests owns (`verifies` its REQ11: each key row observed as GREEN, RED or UNKNOWN against the frozen key). The need is met when the Observer reports TC38 GREEN on main; until then it is open, and a missing report is UNKNOWN, never met. kaal-reviews names no solution and no owner.

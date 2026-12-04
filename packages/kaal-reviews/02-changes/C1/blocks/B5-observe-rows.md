---
id: B5
guid: 021fee6a-8a49-4e20-b16d-6b4efbb8b71a
from: Observer
---

# B5 - observe rows

**Need:** Something that reads an arm's report and a frozen key and gives each row as GREEN, RED or UNKNOWN (UNKNOWN when the row is missing from the report), and does the same for a package's own Cases.

**Why:** kaal-reviews must report observations, not make them (NFR1).

A block only declares the need: no status, no evidence, no `verifiedBy`, and it executes nothing. Which Case verifies it is shown from the Case side: a Case lists this block's guid in its `verifies`. The need is met when such a Case is GREEN on main as the Observer reports it; with none, or with no report, it is open (UNKNOWN, never met). kaal-reviews names no solution and no owner.

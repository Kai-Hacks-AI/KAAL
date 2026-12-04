---
id: B5
guid: 021fee6a-8a49-4e20-b16d-6b4efbb8b71a
from: Observer
---

# B5 - observe rows

**Need:** Something that reads an arm's report and a frozen key and gives each row as GREEN, RED or UNKNOWN (UNKNOWN when the row is missing from the report), and does the same for a package's own Cases.

**Why:** kaal-reviews must report observations, not make them (NFR1).

A block only declares the need: no status, no evidence, no `verifiedBy`, and it names no Case. It executes nothing. kaal-reviews names no solution and no owner.

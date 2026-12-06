---
id: BLK3
guid: 904d9760-2781-4b54-9320-6ae3e5e3d1cd
from: DETECTS
---

# BLK3 - detects known red list

**Need:** The Defect record with its known-red list: a Defect id and the guids of the Cases that show it, as a file of `{defect, cases}`.

**Why:** The check judges that list and never invents or edits it.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence.

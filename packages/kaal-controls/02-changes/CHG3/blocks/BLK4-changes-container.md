---
id: BLK4
guid: 411491f4-d9f4-41d1-a113-1fdb6b58d9de
from: CHANGES
---

# BLK4 - changes container

**Need:** The Change container: where open Changes live, that a gap and a block each carry `guid`, and that change Cases sit beside their gap or block.

**Why:** Open Changes are the only source of the planned RED, so they must be findable and identified by content.

**The need, stated precisely:** A reference declares `change-container` and `case-placement`; a Change folder holds `plan.md`, `gaps/`, `blocks/`; every element carries `id` and `guid`.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence.

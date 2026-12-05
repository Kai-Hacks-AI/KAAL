---
id: BLK3
guid: c336db57-f4ad-46e1-bb12-81c29d2a7c60
from: TESTS
---

# BLK3 - tests case standard

**Need:** A Case states what it verifies in its own frontmatter, by guid, and the Case standard says where each kind of Case sits.

**Why:** The planned set is the Cases that verify a gap or a block, and CONTROLS must find them from content.

**The need, stated precisely:** Every Case carries `guid` and `verifies: [guid]` in its leading frontmatter, and change Cases are told apart from target Cases by what they verify.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence.

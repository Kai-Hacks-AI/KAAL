---
id: B2
guid: f2dae118-66e2-4807-af39-7298b71a92d4
from: Packer
---

# B2 - pack from dist

**Need:** Packing from `dist`, with the digest and the packing tool's revision recorded.

**Why:** The bytes consumers receive must be identifiable and reproducible.

**The need, stated precisely:** For any package that declares one, a tarball is packed from its `dist`; its integrity and the packing tool's revision are recorded. The supplier shows it on its own fixture, not on kaal-tests.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence (found by the reverse lookup, never named here), and whether the need is open is derived from that Case's outcome. kaal-tests names no solution and no owner.

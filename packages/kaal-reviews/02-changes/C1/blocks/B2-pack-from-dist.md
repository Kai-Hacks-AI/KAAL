---
id: B2
guid: 9b20a895-7c20-43d2-89d4-4763c106cf79
from: Packer
---

# B2 - pack from dist

**Need:** Packing from `dist`, with the digest and the packing tool's revision recorded.

**Why:** The bytes consumers receive must be identifiable and reproducible.

A block only declares the need. It carries no status and no evidence: its Case (`B2-pack-from-dist.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-reviews names no solution and no owner.

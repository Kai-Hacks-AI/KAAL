---
id: B1
guid: c7ea6033-0040-4d88-9171-0641df9b9b1d
from: Builder
---

# B1 - build to dist

**Need:** A repeatable build of the shipped content into `dist`, from `13-source`.

**Why:** What ships must be compiled `.js` derived from source: Node does not strip types inside `node_modules`.

A block only declares the need. It carries no status and no evidence: its Case (`B1-build-to-dist.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-reviews names no solution and no owner.

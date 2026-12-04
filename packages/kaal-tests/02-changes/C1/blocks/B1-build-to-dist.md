---
id: B1
guid: 6eacdf31-11b7-479c-806a-dc99d6560f98
from: Builder
---

# B1 - build to dist

**Need:** A repeatable build of the shipped content into `dist`, from `13-source`.

**Why:** What ships must be derived from source, not assembled by hand.

**The need, stated precisely:** The same commit builds `dist` with the same content digest, `dist` holds only compiled `.js`, and it runs from `node_modules` on Node >=24 (Node does not strip types inside `node_modules`).

A block only declares the need. It carries no status and no evidence: its Case (`B1-build-to-dist.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-tests names no solution and no owner.

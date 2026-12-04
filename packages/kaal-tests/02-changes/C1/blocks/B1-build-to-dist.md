---
id: B1
guid: 6eacdf31-11b7-479c-806a-dc99d6560f98
from: Builder
---

# B1 - build to dist

**Need:** A repeatable build of the shipped content into `dist`, from `13-source`.

**Why:** What ships must be derived from source, not assembled by hand.

**The need, stated precisely:** A package that declares a TypeScript build gets a `dist` of compiled `.js` only, built reproducibly (two clean builds give one content digest), with the compiler and exact version recorded, that runs from `node_modules` on Node >=24 (Node does not strip types inside `node_modules`). kaal-tests' own `dist` is verified by its target Cases (NFR6), not by this block.

A block only declares the need. It carries no status and no evidence: its Case (`B1-build-to-dist.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-tests names no solution and no owner.

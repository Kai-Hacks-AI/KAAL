---
id: B1
guid: 6eacdf31-11b7-479c-806a-dc99d6560f98
---

# B1 - build to dist

**Need:** A repeatable build of the shipped content into `dist`, from `13-source`.

**Why:** What ships must be derived from source, not assembled by hand.

**Met when:** The same commit builds `dist` with the same content digest, `dist` holds only compiled `.js`, and it runs from `node_modules` on Node >=24 (Node does not strip types inside `node_modules`).

**Blocks:** G9

A need, not a solution. kaal-tests does not own it and names no owner; the agents of the capability that does place it.

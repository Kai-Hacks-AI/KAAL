---
id: C1-B4
guid: 2dbd3bb3-8261-4c1b-8092-346bfa4f801a
---

# B4 - TypeScript emission

**Need:** A repeatable source-to-JavaScript step for targets that declare TypeScript runtime sources.

**Why:** Node 24 refuses to strip types for packages under `node_modules`. See [Node.js TypeScript documentation](https://nodejs.org/docs/latest-v24.x/api/typescript.html#type-stripping-in-dependencies).

**Met when:** PACKAGES can Pick the declared TypeScript runtime sources into a `dist/` whose installed entry point and runtime imports resolve to runnable JavaScript. An offline install and invocation verifies the result.

**Blocks:** G1 and G2 for TypeScript runtime sources. The current DO covers npm-ready runtime files. The emission mechanism belongs to the PACKAGES delivery capability.

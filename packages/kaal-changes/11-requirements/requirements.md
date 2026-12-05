---
id: REQS
guid: 9642fcb8-0233-41f5-8d33-d7d5e7c7816e
---

# Requirements

Flat, architecture-agnostic. One file each, with `id` and `guid` in its frontmatter.

- [REQ1](REQ1.md) a Change is plan, gaps and blocks, and only there.
- [REQ2](REQ2.md) solution folders hold intended truth only.
- [REQ3](REQ3.md) target Cases stay with the solution, change-only Cases with the Change.
- [REQ4](REQ4.md) every element has id and guid; links use guids.
- [REQ5](REQ5.md) the minimal change-container reference exists and declares it.
- [REQ7](REQ7.md) Changes are `CHG<n>`, gaps `GAP<n>` and blocks `BLK<n>`.
- [REQ8](REQ8.md) the package exposes a documented public check that reports conformance facts and no verdict.
- [NFR1](NFR1.md) declare the container only.

The conformance Cases K1 to K6 sit beside the requirements here; K7 sits beside the intent in [10-intent](../10-intent/).

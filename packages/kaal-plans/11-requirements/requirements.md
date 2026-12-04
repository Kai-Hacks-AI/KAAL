---
id: REQS
guid: a9493b10-8a2b-482d-86f7-023c0a209fd6
---

# Requirements

Flat, architecture-agnostic. One file each, with `id` and `guid` in its frontmatter.

- [REQ1](REQ1.md) a Change is plan, gaps and blocks.
- [REQ2](REQ2.md) a gap states current and target and links its Case.
- [REQ3](REQ3.md) a block states need, why and met-when, with its Case.
- [REQ4](REQ4.md) solution folders hold intended truth only.
- [REQ5](REQ5.md) target Cases stay with the solution, change-only Cases with the Change.
- [REQ6](REQ6.md) every element has id and guid; links use guids.
- [NFR1](NFR1.md) declare only.

The conformance Cases P1 to P6 are in [test-cases/](test-cases/). Each checks a package's `02-changes` and solution folders against the standard.

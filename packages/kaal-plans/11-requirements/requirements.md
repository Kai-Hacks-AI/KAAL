---
id: REQS
guid: a9493b10-8a2b-482d-86f7-023c0a209fd6
---

# Requirements

Flat, architecture-agnostic. One file each, with `id` and `guid` in its frontmatter.

- [REQ1](REQ1.md) a gap only declares current, target and targets; target Cases and change Cases are kept apart.
- [REQ2](REQ2.md) an open gap has a RED Case on the current state.
- [REQ3](REQ3.md) a prerequisite only declares its need and role; its Case provides the evidence.
- [NFR1](NFR1.md) declare planning content only.

The conformance Cases P1 to P3 are in [test-cases/](test-cases/). They read the gaps and prerequisites of a package and check them against the planning standard.

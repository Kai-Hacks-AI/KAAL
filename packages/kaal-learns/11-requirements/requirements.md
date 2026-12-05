---
id: REQS
guid: 70d57173-fefc-4d59-98bd-2026a082c0f8
---

# Requirements

Flat, architecture-agnostic. One file each, with `id` and `guid` in its frontmatter.

- [REQ1](REQ1.md) a learning is one of four kinds, in the folder of its kind, with an id of its kind and a guid.
- [REQ2](REQ2.md) a learning outside `20-learnings`, or under a drifted spelling, is flagged, never silently accepted.
- [REQ3](REQ3.md) every rehearsal run points back at the retained definition it evaluated, by path and digest.
- [REQ4](REQ4.md) the check reports facts, never a verdict; no learnings is a fact.
- [NFR1](NFR1.md) own the place and the identity of learnings, nothing else.

The Cases sit beside the requirement they verify and point at it, never the other way. They run the check on fixture packages built at run time.

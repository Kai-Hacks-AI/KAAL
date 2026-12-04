---
id: REQ3
guid: e64485ba-72a8-4268-a1fb-278ca587e105
---

A prerequisite (a block) is dumb: it declares only its id, its guid, the need, the role the need is placed on and, as a pointer, `verifiedBy: [guid, ...]`, the Cases that verify it. A Case may also verify it by `verifies`; either way the Case is the evidence and is executed by the Runner, never by another Case. It carries no status, no RED or GREEN, no evidence, no solution and no owner. The Case that provides the evidence verifies it by guid, and whether it is open is derived from that Case's outcome.

**Verified by:** P3 on fixtures with a missing need or role, a status or evidence field, a named owner and a prerequisite no Case verifies, and a prerequisite verified through `verifiedBy`.

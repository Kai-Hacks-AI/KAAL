---
id: REQ3
guid: e64485ba-72a8-4268-a1fb-278ca587e105
---

A prerequisite (a block) is dumb: it declares only its id, its guid, the need, the role the need is placed on and nothing about any Case: a block knows nothing about its Cases and has no `verifiedBy`. A Case verifies it by `verifies` (the one relationship, Case to target guid, Block included). Which Cases verify a block is found by reverse lookup on the block guid; the Runner executes them and the Observer reports. RED, UNKNOWN or absent evidence leaves the block unresolved.A Case verifies targets in one context only (REQ9): a block is verified by Cases that verify blocks or gaps, never by a Case that also verifies a requirement. It carries no status, no RED or GREEN, no evidence, no solution and no owner. The Case that provides the evidence verifies it by guid, and whether it is open is derived from that Case's outcome.

**Verified by:** P3 on fixtures with a missing need or role, a status or evidence field, a named owner and a prerequisite no Case verifies, and a prerequisite that lists Cases itself (`verifiedBy`).

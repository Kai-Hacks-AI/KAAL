---
id: RV1
guid: cbe39aa7-12cf-4e0b-b467-098294857c94
status: observed
---

# RV1 - plans age without being implemented

**What happened:** An accepted plan can sit on main while other capabilities evolve. Its gaps can be resolved elsewhere in the meantime, so the Cases that were RED when the plan was accepted can turn GREEN without the plan's own DO ever starting.

**Learning:** Re-execute the Cases before authorizing a DO. A GREEN change Case means the gap is stale: the work may already be done elsewhere and may be unnecessary. This supports not building for its own sake.

**Evidence:** P2 reads exactly this: the change Case of every gap must be RED on the current state, and a GREEN one means the gap is stale (REQ2). Seen so far only in the design of that rule, not yet on a real plan that aged.

An observed learning, not a standard. Whether it becomes a requirement, a control or a Change is a separate product decision.

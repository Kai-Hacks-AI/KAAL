---
id: REQ2
guid: 24e2ef02-abd4-4cf8-aac4-7a5841f80950
---

The change Case of a gap is RED on the current state while the gap is open: a target has no target Case, a target Case is RED, or a removal check fails. A GREEN change Case means the gap is closed: its Change delivers it, and delivery is derived from that evidence (a Change is delivered when every gap it closes is GREEN). A closed gap stays, with its change Case, until the ACT retires it, and its history is kept. Current testing (the Cases already on main) is regression and is not read as evidence of a gap.

**Verified by:** TC30, P2 on a fixture whose change Case is GREEN: the gap is closed, not stale.

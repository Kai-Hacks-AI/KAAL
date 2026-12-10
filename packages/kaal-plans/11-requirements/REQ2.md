---
id: REQ2
guid: 24e2ef02-abd4-4cf8-aac4-7a5841f80950
---

The change Case of a gap is RED on the current state while the gap is open: a target has no target Case, a target Case is RED, or a removal check fails. PLANS reads the outcome of a gap's change Case as evidence and reports it as found: a RED outcome is an open gap; a GREEN outcome is not a finding, so PLANS does not call the gap stale and does not remove it. What closing a gap or delivering a Change means is CHANGES' to define; PLANS neither owns nor restates it, and keeps a gap and its Case until their owner retires them. Current testing (the Cases already on main) is regression and is not read as evidence of a gap.

**Verified by:** TC30, the check itself on a package whose change Case is GREEN: it reports nothing.

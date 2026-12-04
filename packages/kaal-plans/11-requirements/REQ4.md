---
id: REQ4
guid: 136f489f-95ad-48ba-a4c4-74ba7f97950f
---

The PLANS script reports per Change whether it is implementable yet: whether the structure is ok, and the outcome of each block's Case as GREEN, RED or UNKNOWN (missing or crashing). It reads the outcomes from a results file passed in, in the shape PLANS defines for the Observer. It gives no verdict and no go or no-go exit code (it exits 0 unless the tool itself fails), and it writes no status into the plan.

**Verified by:** P4 on four fixture plans: ready, a RED block, an UNKNOWN block and a malformed plan.

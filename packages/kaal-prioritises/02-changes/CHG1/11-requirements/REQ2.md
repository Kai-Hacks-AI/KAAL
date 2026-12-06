---
id: REQ2
guid: d6c495e9-2fde-4dcd-a5e0-638a404e0f5b
---

A higher-plan block states its own `intent`, what is wanted at its level, in addition to the guid it points at. A block that points correctly but states no intent of its own is merely derived from the plan below and FAILs: `kaal-prioritises check <plan-dir> --plans <plans-dir>` exits 1 for it. Intent flows down and is stated at each level; readiness is never taken from the lower plan alone (a higher block is met by a Case of its own at its level, which may read lower evidence as input; that Case belongs to later Changes).

**Verified by:** the built `kaal-prioritises check` on a pointing fixture that states an intent and one that does not (`TC591`).

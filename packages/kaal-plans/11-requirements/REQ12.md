---
id: REQ12
guid: 5999ee2e-8abd-421e-8554-3b47f3878b62
---

A plan that sits in a Change folder (`plan.md` beside the Change's `change.md`) carries an `id` and `guid` of its own, distinct from the Change's id and guid (for example PLN1 inside CHG1). It holds no Change identity (no Change id, no release pointer) and no status. The Change itself is `change.md`, whose format CHANGES owns. A legacy Change folder without `change.md` keeps its identity in `plan.md` until it is next touched.

**Verified by:** a Case on two fixtures, one whose plan carries its own identity and one whose plan carries the Change's identity or a status.

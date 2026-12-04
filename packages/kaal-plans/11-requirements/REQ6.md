---
id: REQ6
guid: dc75836f-5aa5-4ccf-9909-651761a11448
---

Every element (intent, requirement, component, gap, block, plan, Case) carries `id` (for people) and `guid` (a random UUID, never changed, for machinery). Links use the guid only. Guids are unique in the package.

**Verified by:** P6 on fixtures with a missing id, a missing guid and a duplicate guid.

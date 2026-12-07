---
id: REQ1
guid: 735004e5-a10b-4372-b8a8-9ac0d50c5a18
---

A review is declared with three mandatory, distinct roles. The **scope** is what is examined (a package at a revision). The **reference** is what the scope is compared against (here the baseline: the recorded result of the same frozen tasks at an earlier revision). The **criteria** are the rules of judgement (here the package's own targets, given by guid). A definition with a missing role, or whose criteria restate its reference, is reported incomplete with the roles listed.

**Verified by:** Fixture definitions: one complete is accepted; one without a reference is reported incomplete with `missing: [reference]`; one whose criteria equal its reference is reported as overlapping.

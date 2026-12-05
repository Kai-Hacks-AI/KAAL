---
id: REQ5
guid: 66c0c9c8-fa6d-4504-b2b0-ed0cb38db55c
---

A `judgement` result (for example from REVIEWS) carries a `conclusion` the reviewer chose and no `outcome`. A completed judgement must carry a non-empty `conclusion`; `createResult` turns one without it into a failed execution with a diagnostic, and `exitCodeOf` gives 3 for it. A completed judgement exits 0 and a failed one exits 3. Exit 0 then means only that the judgement completed, never PASS: the result is `kind: judgement` with no `outcome`, and a consumer reads `kind` to tell the two apart. SHARES gives a judgement no PASS or FAIL authority, and the consumer decides what the conclusion means.

**Verified by:** `createResult` and `exitCodeOf` for judgement results (`test-cases/REQ5-judgement_without_authority.test.ts`).

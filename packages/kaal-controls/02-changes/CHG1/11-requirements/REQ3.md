---
id: REQ3
guid: f9d0b438-bace-4070-abe5-15eba5ae767d
---

Invalid or incomplete evidence never gives a conclusive verdict: a missing, unreadable or foreign report, a required Case that is absent or UNKNOWN, a failed or not-run execution and an incomplete run each give UNKNOWN; an established RED is the exception and gives FAIL (REQ2).

**Verified by:** each kind of unusable evidence, through the packaged `kaal-controls check` only (`test-cases/REQ3-check_unknown.test.ts`).

---
id: REQ2
guid: 150317e1-e3dd-4f3b-af2d-d635ce8e2838
---

Admission, FAIL: a listed Case that is GREEN and executed (finding `not-red`: no Defect is shown) or an empty list (finding `no-red-case`: nothing recorded) fails. A failure established by itself is not masked by an unrelated UNKNOWN Case or an incomplete run.

**Verified by:** `test-cases/REQ2-admission-fail.test.ts`.

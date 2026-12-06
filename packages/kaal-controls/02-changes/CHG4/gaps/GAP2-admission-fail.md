---
id: GAP2
guid: 72656b52-56f8-4688-a54a-d69a22d8f6fa
targets: [150317e1-e3dd-4f3b-af2d-d635ce8e2838]
---

# GAP2 - admission-fail

**Targets:** REQ2

**Current (main):** CONTROLS has no hotfix admission or exit check; Engineering's interim `hotfix-verify.mjs` judges the exit only, and not that the head list dropped the Case.

**Target:** Admission, FAIL: a listed Case that is GREEN and executed (finding `not-red`: no Defect is shown) or an empty list (finding `no-red-case`: nothing recorded) fails. A failure established by itself is not masked by an unrelated UNKNOWN Case or an incomplete run.

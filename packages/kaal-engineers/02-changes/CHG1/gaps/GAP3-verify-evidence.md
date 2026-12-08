---
id: GAP3
guid: 8b5c1f7c-45d8-4ff7-a0ff-8b3291553a0e
targets: [3986e391-3413-4068-aa3d-3da9faaed5d1]
---

# GAP3 - verify evidence

**Targets:** REQ3

**Current (main):** The package does not exist. Engineering holds the workflow standard only as its own CHG26 text and two Cases (TC46, TC47) inside `engineering/.kaal`; no shipped command or Skill carries it.

**Target:** `kaal-engineers verify evidence FILE` judges a test-runner summary (TAP summary lines) by positive evidence: `PASS` only when the summary is present, at least one test ran, and `pass` equals `tests` with no failed, cancelled, skipped or TODO test. A failed, cancelled, skipped or TODO test, or counts that do not add up, are `FAIL`; a missing or empty summary and zero tests are `UNKNOWN`. Absence of a failure is never a `PASS`.

---
id: REQ3
guid: 3986e391-3413-4068-aa3d-3da9faaed5d1
---

`kaal-engineers verify evidence FILE` judges a test-runner summary (TAP summary lines) by positive evidence: `PASS` only when the summary is present, at least one test ran, and `pass` equals `tests` with no failed, cancelled, skipped or TODO test. A failed, cancelled, skipped or TODO test, or counts that do not add up, are `FAIL`; a missing or empty summary and zero tests are `UNKNOWN`. Absence of a failure is never a `PASS`.

**Verified by:** Synthetic summaries: complete and passing (PASS); one each with fail, cancelled, skipped, todo, and pass different from tests (FAIL); missing summary and zero tests (UNKNOWN). (`test-cases/REQ3-verify-evidence.test.ts`).

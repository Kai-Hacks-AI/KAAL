---
id: REQ3
guid: d5406ef9-1b57-4d30-8b10-2f63c85fa737
---

SHARES does not decide whether domain evidence is valid or complete; the producing capability owns that and declares it in `evidence`. Evidence the capability declares invalid or incomplete never yields a conclusive outcome: `createResult` turns a requested `PASS` or `FAIL` into `UNKNOWN` and adds a diagnostic that names why. `UNKNOWN` is never converted into `PASS` or `FAIL`, and a failed execution carries no outcome.

**Verified by:** `createResult` with valid, invalid and incomplete evidence (`test-cases/REQ3-inconclusive_evidence.test.ts`).

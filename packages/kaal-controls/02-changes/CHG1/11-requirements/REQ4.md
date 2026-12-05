---
id: REQ4
guid: fa9ef9b3-ff0c-476a-9868-9956ab2a5946
---

The result has a structured JSON object on stdout (schema, verdict, and for each required Case what was found) and an exit code: 0 PASS, 1 FAIL, 2 UNKNOWN, 3 tool failure. Tool failure is a wrong command or an unreadable rule, never a verdict. The common command semantics (exit-code and result envelope) belong to SHARES; CONTROLS defines only its verdict values.

**Verified by:** the result contract, through the packaged `kaal-controls check` only (`test-cases/REQ4-result_contract.test.ts`).

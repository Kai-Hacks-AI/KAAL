---
id: REQ2
guid: 8894c12d-45c2-436e-9137-44280afca2df
---

FAIL requires valid, complete evidence and a successful observation: a required Case that is RED, with execution succeeded and the run complete, gives FAIL. A RED beside a failed execution or an incomplete run is UNKNOWN, and so is a RED beside a required Case with missing evidence: one conclusive RED never outweighs unusable evidence for another required Case.

**Verified by:** a RED observed Case, through the packaged `kaal-controls check` only (`test-cases/REQ2-check_fail.test.ts`).

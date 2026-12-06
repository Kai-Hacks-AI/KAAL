---
id: REQ1
guid: 14b9cae2-f49e-4687-b164-2aab92626f94
---

A Release has two dimensions of readiness, both verified by the Release Plan's own Cases:

- **Gaps** establish the delta towards the intended Release outcomes.
- **Blocks** establish supplier and dependency readiness.

A Release is **ready** only when every applicable gap is closed and every block is satisfied, each with evidence: the Observer's report shows the Case of that gap or block GREEN. RED is an observed failure and UNKNOWN is missing evidence; either leaves the Release not ready, as does a gap or block without a Case or without an entry in the report. **No blocks is valid** (a Release may depend on no supplier) and does not by itself prevent readiness. A Release with neither gaps nor blocks has nothing to check and is not ready.

The Change Plans that deliver the parts answer the Release Plan, but do not replace its Cases: the Release Plan verifies its own gaps and blocks.

Readiness is not closure and not publication. Closing the release PLAN (its ACT) and publishing are separate acts, each with its own authority (for publication the Owner's go). A ready verdict authorizes neither.

**Verified by:** the target Case of REQ1 once delivered (CHG1 DO).

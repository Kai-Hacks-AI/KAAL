---
id: REQ1
guid: 14b9cae2-f49e-4687-b164-2aab92626f94
---

A Release is **ready** only when every one of its blocks is GREEN in the Observer's report. A block that is RED or UNKNOWN, or that has no Case or no entry in the report, leaves the Release not ready (RED keeps it not ready as an observed failure, UNKNOWN as missing evidence). A Release without blocks is not ready (nothing to check is not GREEN).

Readiness is not closure and not publication. Closing the release PLAN (its ACT) and publishing are separate acts, each with its own authority (for publication the Owner's go). A ready verdict authorizes neither.

**Verified by:** the target Case of REQ1 once delivered (CHG1 DO).

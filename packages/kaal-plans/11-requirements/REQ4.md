---
id: REQ4
guid: 136f489f-95ad-48ba-a4c4-74ba7f97950f
---

The PLANS script reads a Change and the Observer results file and gives a readiness verdict per Change, ready or not ready, with the structure and each block's Case outcome (GREEN, RED or UNKNOWN: missing or crashing) as the reasons. UNKNOWN is never ready. The exit code carries the verdict: 0 ready, 1 not ready, 2 the tool itself failed. It writes no status into the plan. It judges the readiness of the plan and nothing else.

**Verified by:** P4 on four fixture plans (ready, a RED block, an UNKNOWN block, a malformed plan), checking the verdict, the exit code and the reasons line by line.
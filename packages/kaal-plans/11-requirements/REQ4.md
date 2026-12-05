---
id: REQ4
guid: 136f489f-95ad-48ba-a4c4-74ba7f97950f
---

The PLANS script reads a Change and the Observer results file and gives a readiness verdict per Change, ready or not ready, with the structure and each block's Case outcome (GREEN, RED or UNKNOWN: missing or crashing) as the reasons. UNKNOWN is never ready. A GREEN outcome counts only as the Observer reported it whole: when the report states the Case's execution it must be `succeeded`, and when it states completeness it must be complete, otherwise the outcome is UNKNOWN, so GREEN with a failed execution or incomplete evidence never satisfies a block. The exit code carries the verdict: 0 ready, 1 not ready, 2 the tool itself failed. It writes no status into the plan. The structure is not ok when a gap has no change Case that verifies it, or when a target of a gap has no Case that verifies it. That is coverage, whether a Case exists, not its outcome: the verdict says whether a DO may start, so the outcome of target and gap Cases, RED before the DO, is never consulted, and a plan with full coverage and no blocks is ready. It judges the readiness of the plan and nothing else.

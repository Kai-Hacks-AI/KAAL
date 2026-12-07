---
id: GAP6
guid: 8cb09d28-a799-49d5-9276-b60e2bcb4b7a
targets: [57042b7c-d278-4dac-ba01-726ca7ac2b79]
---

# GAP6 - Defect scope and evidence

**Targets:** REQ6

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** DETECTS owns the Defect declaration, its scope and the evidence of its existence and resolution; it owns no change strategy. The declaration is the record (id, guid, declared elements, `side`). The scope is the declared elements: the only things a correction of the Defect may change, compared as content, so that the differing elements are a subset of the declared elements and anything else is outside the Defect; a declared side (content, what is moved, or machinery, what is moving) that does not match where the differing elements are is not PASS, and an element or side that cannot be identified is UNKNOWN. Existence is evidenced by a recorded Defect whose verifying Case(s) are RED before the correction and on the known-red list. Resolution is evidenced by the same Cases GREEN after the correction and its known-red entries removed; removing entries alone is not resolution. RED before and GREEN after apply regardless of the Change strategy that carries the correction (ordinary, emergency or another). Admission of an emergency Change, its permitted scope and its isolation (including that nothing else travels with it) belong to CHANGES; reusable judging machinery belongs to CONTROLS and observing the Cases to TESTS. Where and when the record is stored and delivered is consumer policy, and DETECTS names no branch, ruleset, check or workflow. DETECTS states this as evidence and scope only, in its help and Skill.

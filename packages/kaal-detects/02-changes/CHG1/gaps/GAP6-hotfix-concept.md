---
id: GAP6
guid: 8cb09d28-a799-49d5-9276-b60e2bcb4b7a
targets: [57042b7c-d278-4dac-ba01-726ca7ac2b79]
---

# GAP6 - hotfix concept

**Targets:** REQ6

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** DETECTS owns the concept of hotfix work, stated for any consumer and independent of branch names, rulesets and checks (Engineering owns branch policy and ruleset specifics). Hotfix work (hotfix admission) is the closing of exactly one Defect; other entry kinds a consumer allows, such as flowing down content that has already landed, are its own policy and outside this concept: (1) the Defect is recorded (record, verifying Case(s), known-red entries) and its RED is demonstrated on the state before the fix, before the fix is accepted; where and when the record is stored and delivered (an earlier delivery, an earlier commit of the same delivery, another line) is consumer policy, and DETECTS owns only the evidence relationship (Case, verifies, Defect); (2) the differing elements of base and head, compared as content, are a subset of the Defect's declared elements, and anything else is unwanted; (3) it travels alone (one Defect, no other change). The Defect states its `side`, content or machinery, and is verified in the matching place; a declared side that does not match where the differing elements are is not PASS, and an element or side that cannot be identified is UNKNOWN. A Defect is closed only on evidence that its verifying Cases turned GREEN; removing known-red entries alone is not closure. A hotfix entry must therefore protect: that a Defect is recorded with RED demonstrated before the fix, that the change is inside its declared elements on the declared side, that nothing else travels, and that closure rests on GREEN evidence. DETECTS states this as concept and needs only; judging is CONTROLS' and observing is TESTS'.

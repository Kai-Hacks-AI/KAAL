---
id: REQ6
guid: 57042b7c-d278-4dac-ba01-726ca7ac2b79
---

DETECTS owns the concept of hotfix work, stated for any consumer and independent of branch names, rulesets and checks (Engineering owns branch policy and ruleset specifics). Hotfix work (hotfix admission) is the closing of exactly one Defect; other entry kinds a consumer allows, such as flowing down content that has already landed, are its own policy and outside this concept: (1) the Defect and its verifying Case(s) are on the base first, the Case RED and on the known-red list; (2) the differing elements of base and head, compared as content, are a subset of the Defect's declared elements, and anything else is unwanted; (3) it travels alone (one Defect, no other change). The Defect states its `side`, content or machinery, and is verified in the matching place; a declared side that does not match where the differing elements are is not PASS, and an element or side that cannot be identified is UNKNOWN. A Defect is closed only on evidence that its verifying Cases turned GREEN; removing known-red entries alone is not closure. A hotfix entry must therefore protect: that a Defect exists on the base, that the change is inside its declared elements on the declared side, that nothing else travels, and that closure rests on GREEN evidence. DETECTS states this as concept and needs only; judging is CONTROLS' and observing is TESTS'.

**Verified by:** the packaged help text for the protections and the absence of branch, ruleset or check names (`test-cases/REQ6.test.ts`).

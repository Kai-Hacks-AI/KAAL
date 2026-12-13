---
id: REQ25
guid: 7ebd3aca-3b9c-459c-8f73-6c20de22b5a9
---

An object is a verification target only because a Test Case names it in `verifies`. Carrying an `id` or a `guid` does not make an object require verification, and an object may name Test Cases (a PLAN, a requirement's own text) without violating the Case standard. The scan `check-test-cases` reports as facts only what concerns Cases and the targets they name: a Case without `verifies`, a `verifies` guid that resolves to nothing, a Case not beside its target, a Case that runs another Case or reads its output, and a Case id that is not `TC<n>`. It reports no finding about an object merely because it carries an identity. A target that names a Test Case (a reverse link) is reported at most as a fact, never as a violation: whether a Requirement may reference its Cases is a rule of the capability that owns Requirements, and TESTS does not judge Requirement conformity.

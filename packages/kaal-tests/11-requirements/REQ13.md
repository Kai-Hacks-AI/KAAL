---
id: REQ13
guid: 91258809-8894-4109-98de-364bc589746b
---

A Test Case defines verification and executes nothing, including another Case: the Test Runner executes Cases and the Observer reports outcomes, as the versioned per-Case GREEN, RED or UNKNOWN report that a consumer reads. A Case may verify more than one kind of target (a requirement, a gap, a block). A block carries its own set of verifying Case guids (`verifiedBy`), which may overlap with the Cases that verify solution requirements, and a supplier's Cases are referenced by guid and executed by the Runner, not by a consumer's Case. A scan reports each violation as a fact, with no verdict.

**Verified by:** A fixture package with good Cases gives no violation: a Case that verifies a requirement and a gap together, and a block whose `verifiedBy` names Case guids. Bad fixtures give, one each, `runs-another-case`, `reads-case-output` and `block-without-cases`, and nothing else is flagged.

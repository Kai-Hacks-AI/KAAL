---
id: REQ13
guid: 91258809-8894-4109-98de-364bc589746b
---

A Test Case defines verification and executes nothing, including another Case: the Test Runner executes Cases and the Observer reports outcomes, as the versioned per-Case GREEN, RED or UNKNOWN report that a consumer reads. A Case may verify more than one kind of target (a requirement, a gap, a block). There is one relationship: a Case verifies a target guid, and a block counts as a target. A block knows nothing about Cases (no `verifiedBy`), the reverse lookup by the block's guid is TESTS', and a shared Case may verify a requirement and a block together, and no target stores a link back to its Cases, in prose or in a table. A supplier's Cases are executed by the Runner, not by a consumer's Case. A scan reports each violation as a fact, with no verdict, in a versioned report (`kaal-tests/check-test-cases@1`): besides the Case-standard rules it reports a Case without `verifies`, a `verifies` guid that resolves to nothing, a target without `id` or `guid`, and a requirement, gap or block that no Case verifies, where guids and Cases are resolved across every package of the tree and not only the scanned one.

**Verified by:** A fixture package with good Cases gives no violation: a Case that verifies a requirement and a block together, and a block that names no Cases. Bad fixtures give, one each, `runs-another-case`, `reads-case-output` and `stored-reverse-link`, and nothing else is flagged.

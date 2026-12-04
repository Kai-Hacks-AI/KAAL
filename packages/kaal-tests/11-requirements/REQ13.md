---
id: REQ13
guid: 91258809-8894-4109-98de-364bc589746b
---

A Test Case defines verification. It exercises the capability it verifies, and it does not execute or read another Case: the Test Runner executes Cases and the Observer reports outcomes, as the versioned per-Case GREEN, RED or UNKNOWN report that a consumer reads. A Case verifies a target guid (a requirement, a gap or a block), only in its own package, and no target stores a link back to its Cases. A Case sits close to its target: in the same folder as every target it verifies. A requirement Case tests only through the package's public interface, never through its internals. A scan reports each violation as a fact, with no verdict, in the versioned report `kaal-tests/check-test-cases@1`: a Case that runs another Case or reads its output, a stored link back to a Case, a Case without `verifies`, a `verifies` guid that resolves to nothing in the package, a target without `id` or `guid`, a target that no Case verifies, and a Case not beside all its targets.

**Verified by:** A fixture package with good Cases (beside their targets, a Case verifying two requirements in one folder, a block with no Cases named) gives no violation. Bad fixtures give, one each, `runs-another-case`, `reads-case-output`, `stored-reverse-link` and `case-not-beside-target`, and nothing else is flagged.

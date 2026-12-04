---
id: REQ13
guid: 91258809-8894-4109-98de-364bc589746b
---

A Case is of one kind and stands alone. A target Case declares `verifies: [guid]` of a requirement of its package (REQ, NFR, INT). A change Case declares the guid of a gap or block. No Case executes another Case or parses another Case's output, report or TAP: results are observed only through TESTS' own reporting, whose per-Case GREEN, RED or UNKNOWN report is the consumer interface. The one exception is a block Case that declares `exception: supplier-case-by-guid` in its frontmatter: it may run a supplier's Case, found by guid and never named by file, until the Observer report is available to it. The scan reports each violation as a fact, with no verdict.

**Verified by:** A fixture package with good Cases gives no violation. Bad fixtures give, one each, `wrong-kind-target` (a target Case that verifies a gap, and a change Case that verifies a requirement), `runs-another-case` and `reads-case-output`, and nothing else is flagged. A block Case that declares the exception and runs a supplier Case found by guid is not flagged. The declaration alone does not permit running a Case by file name, and the same declaration on a target or gap Case is still flagged `runs-another-case`.

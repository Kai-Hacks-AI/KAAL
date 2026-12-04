# PLAN - kaal-tests: the Case standard

## Why

PLANS' P8 read P3's test output to decide UNKNOWN, because no usable observer report existed. A Case that executes or parses another Case's output makes a result depend on how that output happens to be printed, and it hides who observed what. Verification, execution and reporting are three different jobs.

## The product model

- A **Test Case (TC)** defines verification. It executes nothing, including another TC.
- The **Test Runner** executes Cases.
- The **Observer** reports outcomes, as the versioned per-Case GREEN, RED or UNKNOWN JSON. That report is the interface a consumer reads.
- A Case may verify more than one kind of target (a requirement, a gap, a block) where that is appropriate. Mixed targets are allowed.
- A **Block** carries its own set of verifying TC guids (`verifiedBy`). The set may overlap with the TCs that verify the solution's requirements. A supplier's Cases are referenced by guid and executed by the Runner, never by a consumer's TC.

## Move: current to intended

One new requirement, REQ13, in the enduring solution (`11-requirements/`), with its target Case TC47. The gap G1 and its change Case TC48 are the only parts that live in this Change.

- **A scan.** `kaal-tests check-cases <package-dir>` reports each violation as a fact (file and rule): `runs-another-case` (a Case executes another Case), `reads-case-output` (a Case reads or parses another Case's output, report or TAP) and `block-without-cases` (a block with no `verifiedBy`). It gives no verdict, and flags no kind of target.
- **The Observer report is the consumer interface.** TESTS supplies `kaal-tests observe <guid>` and the versioned report (C5), and the report JSON is the contract. How a consumer pipes it to its Case and how it interprets the result is the consumer's choice, not TESTS'. TESTS itself never reports UNKNOWN as GREEN.
- **Existing evidence is kept.** Cases that execute today (`assertGapClosed`, `assertSupplierCaseGreen` and C2's TC46, which tests the real behaviour of the block Case and its helper directly) stay as they are and are listed by the scan. Nothing here makes that evidence meaningless or forces a rewrite. The Runner and the Observer replace them when a consumer can use them.
- **Blocks.** The DO of this Change gives B1 to B5 their `verifiedBy` sets (the supplier Case guids they already name), so no block Case needs to execute a supplier Case.

## What this Change contains

- REQ13 and its target Case TC47. TC47 scans good and bad fixture packages and expects exactly the bad ones flagged. A Case that verifies a requirement and a gap together is good.
- [G1](gaps/G1-the-case-standard.md) (target REQ13) and its change Case TC48. It is RED today, and the target Case is RED because no scan exists.

## Out of scope

The Observer report itself (C5), changing existing Cases (the scan lists them), and what a consumer does with the report (CONTROLS judges, GUARDS wires, and consumers compose them). No DO is authorized.

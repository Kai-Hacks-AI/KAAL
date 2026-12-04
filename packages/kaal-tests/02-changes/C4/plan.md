# PLAN - kaal-tests: the Case standard

## Why

PLANS' P8 read P3's test output to decide UNKNOWN, because no usable observer report existed. A Case that executes or parses another Case's output makes a result depend on how that output happens to be printed, and it hides who observed what. The same shape is in our own helpers today: our gap and block Cases run other Cases (`assertGapClosed`, `assertSupplierCaseGreen`). They are the known violations this standard replaces once the Observer report exists. Reading a result is TESTS' job, in one place.

## Move: current to intended

One new requirement, REQ13, in the enduring solution (`11-requirements/`), with its target Case TC47. The gap G1 and its change Case TC48 are the only parts that live in this Change.

- **Kinds of Case.** A *target Case* (in `test-cases/` or `unit-tests/` of the solution) declares `verifies: [guid]` of a requirement of its package (REQ, NFR, INT). A *change Case* (in `02-changes/C<n>/gaps` or `blocks`) declares the guid of a gap or block. A Case that verifies the other kind, or an unknown guid, is flagged.
- **Isolation.** No Case executes another Case or parses another Case's output, report or TAP. Results are observed only through TESTS' own reporting.
- **The Observer report is the consumer interface.** TESTS' per-Case report (`{ "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" } }`, REQ9) is what a consumer reads. This PLAN states it and does not implement it. Until it exists, current Cases that run other Cases stay as they are and are listed by the scan, not changed here.
- **One narrow exception, until the Observer report reaches the consumer.** A block Case that declares `exception: supplier-case-by-guid` may run a supplier's Case, found by guid (option A). TESTS supplies `kaal-tests observe <guid>` and the versioned Observer report (C5), and the report JSON is the contract. How a consumer pipes the report to its Case and how it interprets the result is the consumer's choice, not TESTS'. One possible composition: the consumer runs `observe` and its block Case reads the report JSON it is given, with a missing report read as UNKNOWN. TESTS itself never reports UNKNOWN as GREEN. The exception is dropped once a consumer has such a path.
- **Declaring the exception.** The DO of this Change adds `exception: supplier-case-by-guid` to the block Cases B1 to B5 (frontmatter only, same id, guid and verifies). Until then the scan lists them.
- **A change Case that verifies a block helper** (C2's TC46 does) does not run a block Case, which would be a Case running a Case. It calls the helper directly on fixture supplier trees and observes what the helper does: it passes (GREEN), throws (RED) or skips the test (UNKNOWN). The DO moves TC46 to that form (same id, guid and verifies). If the CPO prefers to keep TC46 as it is, it stays on the scan's list of known violations instead.
- **A scan.** `kaal-tests check-cases <package-dir>` reports each violation as a fact (file and rule: `wrong-kind-target`, `runs-another-case`, `reads-case-output`). It gives no verdict.

## What this Change contains

- REQ13 and its target Case TC47. TC47 scans good and bad fixture packages and expects exactly the bad Cases flagged.
- [G1](gaps/G1-the-case-standard.md) (target REQ13) and its change Case TC48. It is RED today, and the target Case is RED because no scan exists.

## Out of scope

The Observer report itself (C1), and changing existing Cases (the scan lists them). What a consumer such as PLANS does with the report (CONTROLS judges, GUARDS wires, and consumers compose them).

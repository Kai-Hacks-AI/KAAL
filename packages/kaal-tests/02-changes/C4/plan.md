# PLAN - kaal-tests: the Case standard

## Why

PLANS' P8 read P3's test output to decide UNKNOWN, because no usable observer report existed. A Case that executes or parses another Case's output makes a result depend on how that output happens to be printed, and it hides who observed what. The same shape is in our own helpers today: our gap and block Cases run other Cases (`assertGapClosed`, `assertSupplierCaseGreen`). They are the known violations this standard replaces once the Observer report exists. Reading a result is TESTS' job, in one place.

## Move: current to intended

One new requirement, REQ13, in the enduring solution (`11-requirements/`), with its target Case TC47. The gap G1 and its change Case TC48 are the only parts that live in this Change.

- **Kinds of Case.** A *target Case* (in `test-cases/` or `unit-tests/` of the solution) declares `verifies: [guid]` of a requirement of its package (REQ, NFR, INT). A *change Case* (in `02-changes/C<n>/gaps` or `blocks`) declares the guid of a gap or block. A Case that verifies the other kind, or an unknown guid, is flagged.
- **Isolation.** No Case executes another Case or parses another Case's output, report or TAP. Results are observed only through TESTS' own reporting.
- **The Observer report is the consumer interface.** TESTS' per-Case report (`{ "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" } }`, REQ9) is what a consumer reads. This PLAN states it and does not implement it. Until it exists, current Cases that run other Cases stay as they are and are listed by the scan, not changed here.
- **One narrow exception, until the Observer report reaches the consumer.** A block Case that declares `exception: supplier-case-by-guid` may run a supplier's Case, found by guid (option A). The target (option B): the consumer, Engineering, runs `kaal-tests observe <guid>` and the block Case only reads the Observer report JSON it is given (a declared argument or environment path); a missing report is UNKNOWN. No import of TESTS: the report JSON is the contract. CI, CONTROLS and GUARDS work the same way. The exception is dropped when option B exists (C5).
- **A scan.** `kaal-tests check-cases <package-dir>` reports each violation as a fact (file and rule: `wrong-kind-target`, `runs-another-case`, `reads-case-output`). It gives no verdict.

## What this Change contains

- REQ13 and its target Case TC47. TC47 scans good and bad fixture packages and expects exactly the bad Cases flagged.
- [G1](gaps/G1-the-case-standard.md) (target REQ13) and its change Case TC48. It is RED today, and the target Case is RED because no scan exists.

## Out of scope

The Observer report itself (C1), and changing existing Cases (the scan lists them). What a consumer such as PLANS does with the report (CONTROLS judges, GUARDS wires, and consumers compose them).

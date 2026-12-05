# PLAN - kaal-tests: the Case standard

## Why

PLANS' P8 read P3's test output to decide UNKNOWN, because no usable observer report existed. A Case that executes or parses another Case's output makes a result depend on how that output happens to be printed, and it hides who observed what. Verification, execution and reporting are three different jobs.

## The product model

- A **Test Case (TC)** defines verification. It exercises the capability it verifies, and it does not execute or read another TC.
- The **Test Runner** executes Cases.
- The **Observer** reports outcomes, as the versioned per-Case GREEN, RED or UNKNOWN JSON. That report is the interface a consumer reads.
- A Case may verify several targets, all in its own folder (see Placement). The arrow points from the Case to the target only. Intent, requirements and architecture become their own packages later, so these contexts become package boundaries.
- There is **one relationship**: a Case verifies a target guid, and a Block counts as a target. A Block declares its need and role and knows nothing about Cases: no `verifiedBy`, in either direction. TESTS resolves the reverse lookup by the block's guid, the Runner executes the matching Cases and the Observer reports. RED, UNKNOWN or absent evidence leaves the block unresolved. A solution requirement and a block are verified by separate Cases, since they are not in one folder. A supplier's Cases are executed by the Runner, never by a consumer's TC.

## Move: current to intended

One new requirement, REQ13, in the enduring solution (`11-requirements/`), with its target Case TC47. The gap G1 and its change Case TC48 are the only parts that live in this Change.

- **A scan.** `kaal-tests check-test-cases <package-dir>` reports each violation as a fact (file and rule): `runs-another-case` (a Case executes another Case), and `reads-case-output` (a Case reads or parses another Case's output, report or TAP), and `stored-reverse-link` (a target, gap, block or plan names its Case in prose or a table, such as "Verified by: P1", "its Case (...)", "RED case: [T1]" or a Verifier column). The reverse lookup by guid is TESTS', so such links are not stored anywhere, and the DO hunts the existing ones and removes them. It gives no verdict, and flags no kind of target.
- **Findings contract (PACKAGES block C4-B1).** The scan prints `{ "schema": "kaal-tests/check-test-cases@1", "violations": [ { "file": "<path>", "rule": "<rule>" } ] }`, facts only, no verdict. Eight rules: the three above, `case-not-beside-target` (see Placement), `case-without-verifies` (a Case with no `verifies`), `unresolved-verifies` (a `verifies` guid that resolves to nothing), `target-without-id-or-guid` (a requirement, gap or block without `id` or `guid`) and `unverified-target` (a requirement, gap or block that no Case verifies, found by the reverse lookup by guid). **Resolution within the package.** A Case reaches only into its own package, and reaching into another is overreach. The scan resolves guids and finds Cases within the scanned package only: a `verifies` guid of another package (a supplier's block, say) is `unresolved-verifies`, and a requirement, gap or block that only a Case of another package verifies is `unverified-target`. A consumer's block is met by the consumer's own Case, which reads the supplier's Observer report passed in. **Placement, the core rule.** A Test Case sits close to its target: in the same folder as the file of every target it verifies, not in a separate `test-cases` folder, and a fixture sits next to its Case. A Case whose targets are not all in its own folder is `case-not-beside-target`; this also keeps a Case within one context, so there is no separate rule for that. The DO moves the existing target Cases beside their requirements and splits the existing intent+requirement Cases (ids and guids kept). **Guidance, not a rule (in the Skill, in the DO):** a requirement Case tests only through the package's public interface (CLI or exported API), never through internals, paths or layout, so it stays stable while the architecture changes. TC47 verifies REQ13 only. The findings are the supply for PACKAGES block C4-B1 (`6e88efa7-08ad-4981-8cfc-67e654e4af30`): PACKAGES' own Case reads the report, and blocks name no Cases.
- **The Observer report is the consumer interface.** TESTS supplies `kaal-tests observe <guid>` and the versioned report (C5), and the report JSON is the contract. How a consumer pipes it to its Case and how it interprets the result is the consumer's choice, not TESTS'. TESTS itself never reports UNKNOWN as GREEN.
- **Existing evidence is kept.** Cases that execute today (`assertGapClosed`, `assertSupplierCaseGreen` and C2's TC46, which tests the real behaviour of the block Case and its helper directly) stay as they are and are listed by the scan. Nothing here makes that evidence meaningless or forces a rewrite. The Runner and the Observer replace them when a consumer can use them.
- **Blocks.** The blocks name no Cases. A consumer's Case verifies its own block, using the Observer report that is passed in; a supplier's Case verifies only the supplier's own targets. The reverse lookup finds a Case by the block's guid within its own package, and the DO of this Change does not edit the blocks.

## What this Change contains

- REQ13 and its target Case TC47. TC47 scans good and bad fixture packages and expects exactly the bad ones flagged. A Case that verifies a requirement and a gap together is bad: it spans two contexts (`case-not-beside-target`), so the requirement and the gap are verified by separate Cases.
- [G1](gaps/G1-the-case-standard.md) (target REQ13) and its change Case TC48. It is RED today, and the target Case is RED because no scan exists.

## Out of scope

The Observer report itself (C5), changing existing Cases (the scan lists them), and what a consumer does with the report (CONTROLS judges, GUARDS wires, and consumers compose them). No DO is authorized.

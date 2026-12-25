---
id: CHG80
guid: 97a85ea2-974b-47fd-b3e0-6076c0d10ce6
---

# PLAN - a controlled, offline provenance demonstration: what is known before publication, and what only npm can add after it

## Why

The agreed sequence (issue #5226, step 2) has a separate, offline, controlled provenance demonstration after the ship-gate evidence. The Owner has said it may start (25 Dec). The CPO set its terms on #5226 (comment 7888934255): *distinguish pre-existing build and attestation evidence for the exact candidate from any npm-generated evidence that can only exist after publication; do not equate Confirm-time verification or a prior rc.1 bootstrap witness with candidate-specific pre-publication verification; return the precise evidence chain and controlled positive, rejecting and UNKNOWN cases.* This PLAN proposes only that demonstration. It authorises nothing else: no candidate selection, tag, pin, staging or publication, no WIRE, no variable, no ruleset and no change to the HOSTS rc.2 HOLD or GUIDES CHG30 BLK1.

## From

The pieces exist on main and are tested one at a time:
- the guard, the release tag, the tag protection, the Pack integrity and the stage receipt (CHG30, CHG62, CHG77), all before anything is public;
- HOSTS' provenance observation (CHG28 `source`), PACKAGES Confirm, and Engineering's pinned verifier with its pinned, expiring trust material (CHG43, CHG37);
- the recorded real npm pair for `sigstore@2.3.1` (HOSTS CHG26, copied as a CHG43 fixture), which CHG43 GAP5 already runs through the verifier: 11 of 11 pass on main today (checked before this PLAN).

Nobody has put them together in one run, in order, with a verdict per stage, and **nobody has written down which evidence exists at which stage for one candidate**. CHG62 says provenance (P) exists only after publication; CHG77 says the evidence before staging is M, D, the tag, its protection and the integrity. That is a table in two plans, not a demonstrated chain.

## To

1. **A demonstration run, offline.** One scripted run of the real pieces, in the order the workflow runs them, against a **controlled candidate** (the recorded `sigstore@2.3.1` tarball, its recorded digest and commit; it is not HOSTS and not any release candidate): the guard, the tag and its protection, Pack integrity, the stage receipt, then Confirm with the pinned verifier and the HOSTS fake registry serving the recorded pair. The environment is faked (registry, the Git remote, the GitHub API); the checks, the PACKAGES tool, HOSTS and the verifier are real. No network, no signing key, no npm, no Sigstore service. It reads the trust material pinned in the repository and never refreshes it.
2. **The evidence chain, stage by stage (GAP1).** A report, `engineering/14-operations/provenance-demonstration.md`, whose table says for each stage what evidence exists, who establishes it, whether it exists **before publication** or **only after it**, and what happens when it is missing or contradicted. The column that separates the two is the point, and its content is fixed here, not left to the wording: the stages **Dispatch, Release tag, Tag protection, Pack and Stage are exactly "before publication"** (the evidence about the exact candidate is M, D, the tag, its protection, the artifact integrity and the stage receipt); **Confirm is the only stage with "only after publication"**, and the only evidence in it that is so is **P**, npm's two attestations (the SLSA provenance and the publish attestation). Confirm's other evidence (the receipt's integrity, D) is before publication and is marked so in its own rows. No other row may be marked "only after publication". The report states that Confirm-time verification does not substitute for a pre-publication check, and that a bootstrap witness (rc.1) is not candidate-specific evidence.
3. **Controlled cases (GAP2), each a recorded verdict and a reason:**
   - **Positive:** the candidate with every item consistent: PASS at each stage and at Confirm (both attestations authentic and bound, naming the dispatched commit).
   - **Rejecting (FAIL):** the tag not at M; another artifact (the pair is authentic but not bound); a dispatched commit that differs from the commit P names; an altered bundle (not authentic); other bytes on the registry than the receipt's.
   - **UNKNOWN, never PASS:** expired trust material; one of the two attestations missing; the verifier not installed; an unreadable registry; a shallow clone; tag protection that cannot be read; no stage receipt.
   - **The separation itself:** a stage run that is given the attestations and the registry shows it does not read them (staging is decided by the pre-publication evidence alone), and a Confirm given a good P but a contradicted pre-publication fact still ends FAIL.
4. **The report records what makes the run reproducible (F3 of the Owner-side review).** The exact source revision of the run (the commit the demonstration ran on); the digest of every fixture it read (the recorded attestation document and the recorded tarball digest, sha256 of the file and sha512 of the tarball); the pinned trust material it used (the snapshot's path, its digest and its validity window); and the **effective verification time**, a fixed instant the run supplies to the verifier, so that the run never depends on today's date. Re-running on the same revision gives the same table.
5. **The report is the run's output.** The Case writes the table from what the run observed, and the DO commits one recorded run. Where a stage cannot give a verdict offline, the report says UNKNOWN and why; it never fills the cell.

Not in this Change: any production code (the demonstration reads and runs what is on main), any WIRE, any publication, any refresh of trust material, any live registry or GitHub call, the choice of a candidate, and the rc.2 pin and RH3, which stay with the Owner's own gates.

## Because

The CPO asked for the chain and the cases before any live step. A demonstration that composes the real pieces offline is the cheapest way to find a gap between them (a stage that reads evidence it should not, a verdict that does not propagate) before anything is staged. It also fixes in writing which evidence is about the exact candidate before publication and which only npm can add after it.

## Test Cases

- [TC793](gaps/GAP1-the-evidence-chain-is-stated-stage-by-stage.case.test.ts) verifies [GAP1](gaps/GAP1-the-evidence-chain-is-stated-stage-by-stage.md). RED today: the report does not exist. It asserts the **exact** classification, not a keyword: the six stages in order (Dispatch, Release tag, Tag protection, Pack, Stage, Confirm), each stage's rows classified exactly as fixed in item 2, **exactly one evidence item marked "only after publication"** (P) and in no other stage than Confirm, every other row "before publication", no empty cell, no extra stage; and the reproducibility block: the source revision (a 40-hex commit), the sha256 or sha512 of each fixture it names, the trust material's path, digest and window, and the effective verification time.
- [TC794](gaps/GAP2-the-controlled-cases-run-end-to-end.case.test.ts) verifies [GAP2](gaps/GAP2-the-controlled-cases-run-end-to-end.md). Its first test, committed here, is a **placeholder** and RED because the entry is absent; it is not the Case. The DO replaces it with the scenario assertions, named here: the positive, the five rejecting and the seven UNKNOWN cases above run through the real pieces with each verdict and reason asserted exactly, and the two separation cases. **The ACT cannot be requested until those assertions exist and the recorded results of the run are in the report.**

**TC793 is shown to discriminate here, before the DO.** Against a temporary conforming report (not committed) it passes 6 of 6; against seven mutations of that report each makes it RED, and no mutation passes: a stage other than Confirm marked "only after publication" (the Pack row); a second row marked "only after publication"; P marked "before publication" (no row after); a loose wording in the Exists cell; no effective verification time; the Dispatch row missing; the P row naming only one attestation.

Each Case is shown RED against a deliberately broken copy in the DO (a stage that reads P, a Confirm that turns UNKNOWN into PASS, a report that omits the before-or-after column). If a controlled case is GREEN from the start, that is recorded as a signal to refine this PLAN, and no RED is manufactured.

## Order

The collector `kaal/engineering/provenance-demonstration` is cut from main. PLAN, DO (the demonstration entry, the Cases and the recorded report), ACT, promotion. Independent of every other open Change.

Checked before this PLAN: CHG43 GAP5, 11 of 11 pass on main. I have not yet checked that the stage and Confirm jobs of the publishing workflow can both be run in one order against the fake registry; if they cannot, the DO says so and returns to this PLAN with the narrower scope.

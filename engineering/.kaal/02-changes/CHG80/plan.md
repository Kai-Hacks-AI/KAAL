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

Checked before this PLAN: CHG43 GAP5, 11 of 11 pass on main. Whether the stage and Confirm jobs can be run as one chain is settled in Amendment 1 (below): they cannot, and the scope is narrowed to two legs.

## Amendment 1 - feasibility, resolved: two legs, not one chain

The PLAN said the DO would check whether the stage and Confirm jobs can be run in one order on one controlled candidate, and return here with a narrower scope if not. The check is done and they cannot. This amendment states the narrower scope. It changes nothing in the evidence table (item 2), the case list (item 3 stays: one positive, five rejecting, seven UNKNOWN and two separation cases) or the limits of the Change.

**Why one chain on the recorded candidate is impossible.** Confirm relates three facts: the commit the stage run recorded as dispatched (D, which the stage job takes from its own `GITHUB_SHA`), the commit npm's attestation names, and the artifact bytes. The recorded pair for `sigstore@2.3.1` names the commit `46e7056f…` and is bound to one tarball. A stage run in a repository of this checkout records a D that is a hash of this repository's own history, and no commit can be made to have the hash `46e7056f…`. So a positive in which the stage leg and the recorded pair are one run does not exist offline: the attestation would never name the dispatched commit. A signing key to make an attestation for a synthetic candidate is outside the PLAN (no key, no Sigstore service, and the verifier trusts only the pinned Sigstore material).

**What the DO runs instead (two legs, each real, none forged):**
1. **Leg A, before publication, on a synthetic controlled candidate** (PACKAGES' packed-package fixture, with its own M, D and tag): the guard, the release tag, its protection, Pack integrity and the stage job's inputs, with the real marked blocks of the workflow and the real PACKAGES Ship against a fake npm. It produces the stage receipt and `stage.json`. No attestation is read in this leg.
2. **Leg B, Confirm, on the recorded candidate**: the recorded `sigstore@2.3.1` pair and its **recorded tarball** served by HOSTS' fake registry, the real PACKAGES Confirm, the real HOSTS observation, Engineering's pinned verifier and the real relation block, with the dispatch recorded as `46e7056f…` the way a stage run would have recorded it.
3. **The join is stated, not run.** The report says in its own `## Legs` chapter that no single run joins A and B and why (the paragraph above). What joins them is the contract, and one Case in TC794 shows it: every field Confirm reads from the stage outputs (the receipt's name, version, integrity, registry and dist-tag, and `stage.json`'s dispatched revision) is written by leg A's stage job, and Confirm's relation block reads nothing that leg A does not write.

**What is added.** The recorded tarball of `sigstore@2.3.1` as a fixture of this Change, `engineering/.kaal/02-changes/CHG80/fixtures/sigstore-2.3.1.tgz` (9,891 bytes, a public npm package), so that the registry can serve bytes the attestation is about. Its sha512 is recorded in the report and a Case asserts it equals the digest the attestations name (`f06fbf5c…`, already pinned in CHG43's fixture module). It is a fixture, not production code. The report's Reproducibility chapter lists its digest beside the attestation document's.

**Cases follow the legs.** Positive, the five rejecting cases, the seven UNKNOWN cases and the two separation cases keep their names and verdicts. Cases about the tag, its protection, a shallow clone, a missing receipt and a staging that reads no P run in leg A; cases about the bundle, the other artifact, the dispatched commit, the registry bytes, expired trust material, a missing attestation and the verifier not installed run in leg B. The separation "a contradicted pre-publication fact still ends FAIL when P is good" runs in leg B with the registry serving other bytes than the receipt names while both attestations stay good. TC794's assertions state, per Case, which leg it ran in.

**Still true.** No production code, WIRE, tag, pin, candidate selection, staging, publication, variable or ruleset; the HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 stay; the report says plainly that this is two real legs on two controlled candidates and not a release rehearsal.

## Amendment 2 - two results the run found; they are recorded as findings, not changed or hidden

The DO ran the real pieces of both legs. All fifteen controlled cases ran and thirteen end as item 3 names them. Two end differently, and each is a gap between the pieces, which is what the demonstration is for. This amendment records them before the Cases assert anything.

1. **The positive case ends UNKNOWN at the job, not PASS.** In leg B every piece that the PLAN names passes: both attestations are authentic and bound and name the dispatched commit (the relation block PASS), and PACKAGES' Confirm is PASS. The confirm job then adds its own older read, marked STOPGAP in the workflow, which asks `npm view <name>@<version> dist-tags` for `identities.provenance`; npm's dist-tags carry no provenance, so that read always adds UNKNOWN ("the provenance (repository, workflow, commit) is not stated by the registry, so it cannot be compared"), and the overall outcome is the worst. Main already pins this (TC614, CHG37 GAP1: "a consistent publication is inconclusive"). So today no consistent publication can end the job PASS, even with a good P. **The demonstration records this and does not turn it into PASS.** The positive case asserts: every stage before publication PASS, the relation PASS, PACKAGES' Confirm PASS, the job UNKNOWN, with the stopgap finding named.
2. **No stage receipt is FAIL at Confirm, not UNKNOWN.** With `receipt.json` absent the job's registry judge answers FAIL ("the staged receipt, authorization and stage.json are missing"). The PLAN listed it among the UNKNOWN cases. The demonstration records the observed FAIL. The case moves from the seven UNKNOWN to the rejecting list; the UNKNOWN cases become six and the rejecting ones six.

**What this changes.** TC794 asserts the observed verdict and reason of each case, and the two above carry the label "finding". The report gains a `## Findings` chapter naming both, with the pieces and the line of the workflow involved. Nothing else in item 2 (the table), item 3 (every other case) or the limits changes.

**What this does not do.** No production code is changed, no Test Case is weakened, and no verdict is converted: UNKNOWN stays UNKNOWN and is never PASS. Whether the stopgap read is retired and whether an absent receipt is UNKNOWN are separate decisions for a separate PLAN, which the Owner may ask for; this Change only states them.

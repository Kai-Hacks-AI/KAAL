---
id: CHG28
guid: 3fa40bdd-019d-4378-9305-da4559c8d0a6
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Test Cases this PLAN declares as debt.
debt:
  - guid: 129321b2-3850-468f-83b2-dc4e111ffdf9
    kind: planned
    reason: GAP1 - observeProvenance does not report the source commit and the invocation the provenance states; RED until the CHG28 DO
  - guid: a370b506-a0be-4317-ba42-78af6647d475
    kind: planned
    reason: GAP2 - the readiness record does not state the rc.1 publication facts and the rc.2 version; RED until the CHG28 DO
---

# PLAN - HOSTS reports what provenance says about the source, and the readiness record states what rc.1 and rc.2 are

## Why

CPO handover (2026-12-13, sections 2 and 5) and the HOSTS rc.1 evidence assessment: a Confirm that compares a publication with its authorization needs the commit the provenance names, and `observeProvenance` (CHG26) reports the publisher (repository, workflow, ref, builder) but not that commit or the run that built it. The provenance of the published rc.1 names the dispatch commit (`19cd5309`), not the source commit the authorization names (`beac57bd`). HOSTS reports exactly what the statement says and compares nothing; the relation between the two commits is the caller's (Engineering and PACKAGES), and HOSTS decides no tag semantics.

The readiness record (`14-operations/release-readiness.md`) still describes rc.0 and a package with no `package.json`. It is stale for the rc.2 decision: it does not state the rc.1 publication, its artifact identity, or the rc.2 content.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-source-not-reported.md) | Per attestation, `observeProvenance` reports the subjects, `bound`, the publisher, `authentic` and `unverified`. The commit and the run a provenance statement names are not reported. | Each attestation also reports `source`: `{ uri, commit, invocation }` exactly as an SLSA provenance statement states them (`resolvedDependencies[0].uri` and `.digest.gitCommit`, and `runDetails.metadata.invocationId`), and `null` when the statement states none. Like the publisher, it comes from the statement the verifier returned, and is marked unverified with the rest when the bundle is not `authentic: true`. Nothing is compared. |
| [GAP2](gaps/GAP2-readiness-record-is-stale.md) | The record says the next version is rc.0 and does not state the rc.1 publication or the rc.2 content. | The record states the next version of `package.json`, the rc.1 publication facts that the authorization file also states (integrity, source revision), the retrospective rc.1 tag as a correction apart from the publication, and what rc.2 adds and is held on. |

Change Test Cases: [TC99](gaps/GAP1-source-not-reported.case.test.ts) and [TC100](gaps/GAP2-readiness-record-is-stale.case.test.ts), RED today, dying with the Change. TC99 runs `observeProvenance` against the loopback registry serving the recorded attestations of `sigstore@2.3.1` (the CHG26 fixture, in `11-requirements/fixtures-provenance/`) with a stand-in verifier, and expects the commit `46e7056f...` and the invocation of run 9116405766. GAP1 targets REQ22 (guid `fbe9afe3-9506-43d2-b89c-9768558a4ca8`), whose attestation bullet the DO extends; TC96 stays unchanged and GREEN. GAP2 targets no requirement, like CHG10 GAP4: it is a property the release needs (TC41 of CHG10 stays and turns GREEN with it).

## What the DO does

- Extends `observeProvenance` and REQ22 with `source`, and adds the requirement Test Case assertion beside TC96's (benign: a statement without a commit gives `source: null`; hostile: a statement with a malformed commit is reported as stated and never compared). No dependency, no other behaviour change.
- Rewrites the readiness record for rc.2: next version, the rc.1 publication (artifact integrity, source revision, staging run, provenance verified and the commit it names), the rc.1 tag as a retrospective correction of 2026-12-13 (original publication kept apart), the open Confirm question, and the rc.2 content with the holds the CPO and the Owner stated. Facts come from the authorization file and the recorded evidence; it states no authorization that was not given.
- Does not touch the rc.1 or rc.2 `02-releases` records, the tag, the workflow or the registry.

## Standard check

Checked on main: `observeProvenance` already parses the SLSA statement for the publisher; `source` reads two more fields of the same statement. No library is added. TC41 (CHG10 GAP4) is open today and asserts the record names the version of `package.json`.

## Not here

How the tag target relates to the provenance commit, the tag gate, the Confirm comparison and the verifier wiring (Engineering and PACKAGES); the HOSTS rc.2 evaluation (RH3, separate PLAN on `eval/hosts`); any WIRE, tag, staging, Pick/Pack for release or publication.

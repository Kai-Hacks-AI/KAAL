---
id: CHG26
guid: 9fac9367-e7cd-468d-8078-a15110541443
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: a4d6c748-209f-494d-840c-b9d0e36e1502
    kind: planned
    reason: GAP1 - HOSTS does not observe the provenance of a published version, its binding to the artifact's digest or the publisher it states; RED until the CHG26 DO
  - guid: 909e368d-f46b-4a51-bd8f-335a61c411d3
    kind: planned
    reason: GAP2 - HOSTS does not say whether the provenance is authentic, as verified by npm itself; RED until the CHG26 DO
---

# PLAN - HOSTS observes the provenance of a published package from the public registry (rc.2)

## Why

PACKAGES CHG30 (#4701) and Engineering CHG37 both have a block on HOSTS (BLK1): Confirm must establish that a published package's provenance is authentic, bound to the artifact (it names the artifact's own digest), and state the publisher descriptively (repository, workflow). Without it, Confirm of an rc.1 publication can only end UNKNOWN. This is the publishing priority (STOP 1) and an rc.2 capability: the rc.1 content is not reopened.

HOSTS stays generic (Owner, 2026-12-08): the caller passes a registry, a package name, a version and the artifact's digest; HOSTS returns what the registry and npm state. It knows no Publisher, no workflow and no release rule, and compares the publisher with nothing: what counts as the right repository or workflow is the caller's.

## What the public registry shows (recorded 2026-12-10 from `sigstore@2.3.1`, a public package published with provenance)

- The package document states `dist.attestations`: `url` and `provenance.predicateType` (recorded since CHG23, REQ19).
- The `url` answers publicly with `{ attestations: [...] }`. Each entry has a `predicateType` and a Sigstore `bundle` with a `dsseEnvelope`. Two entries were recorded: the npm publish attestation (`https://github.com/npm/attestation/tree/main/specs/publish/v0.1`, whose statement names `pkg:npm/<name>@<version>` and the registry) and the SLSA provenance (`https://slsa.dev/provenance/v1`).
- Both statements carry `subject: [{ name: "pkg:npm/<name>@<version>", digest: { sha512: <hex> } }]`: the sha512 of the published tarball. The SLSA statement carries `predicate.buildDefinition.externalParameters.workflow` (`repository`, `path`, `ref`) and `predicate.runDetails.builder.id`.
- The statements are signed (a certificate chain with a transparency-log entry for the SLSA bundle). Reading the payload is not verifying it: a payload can be well formed and forged. Only a verification makes the stated publisher trustworthy.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-provenance-observation.md) | `viewPackage` says only that a version states attestations (REQ19). HOSTS reads neither their content, their subject digest nor the publisher they state. | `observeProvenance({ registry, name, version, integrity })` reads the attestations of the version from the registry and reports, exactly as the statements state them: each attestation's type, its subject name and sha512 digest, whether a subject digest equals the digest of the artifact the caller holds (`bound`, `null` when there is no subject to compare), and the publisher as stated (`repository`, workflow `path`, `ref`, builder id). A version with no attestations is PASS with `provenance: null`, never "unprovenanced". A document that cannot be read or classified is UNKNOWN. |
| [GAP2](gaps/GAP2-provenance-not-verified.md) | Nothing verifies a signature. | The same result states `authentic`, established by verifying **the very attestation bundle HOSTS consumed**, in process, with a Sigstore verifier and a pinned trusted root. The verifier takes the bundle object HOSTS parsed and returns the statement it verified; HOSTS reports the subject digest, the `bound` fact and the publisher from that verified statement, so no value is read from anything that was not verified. `authentic: true` only when the verifier accepts the bundle and the verified statement is the one the bundle carries; `false` when it rejects it or returns a different statement; `null` (the result UNKNOWN) when it cannot run (no usable trusted root, an unknown bundle type). A separately retrieved document, or a command that retrieves its own copy (such as `npm audit signatures`), does not count: it would establish nothing about the bytes HOSTS read. A publisher from a bundle that is not `authentic: true` is marked `unverified`. |

Change Cases: [TC94](gaps/GAP1-no-provenance-observation.case.test.ts) and [TC95](gaps/GAP2-provenance-not-verified.case.test.ts). Both **run** `observeProvenance` against a loopback registry that serves the real attestations of `sigstore@2.3.1` (recorded in `gaps/fixtures/`), so they are RED today because the function does not exist, and they die with the Change (the DO moves the fixture beside the other npmjs fixtures). TC95 injects a stand-in verifier (the function takes an optional `verifier`) so it tests the property, not Sigstore: the verifier is applied to the bundle HOSTS consumed and nothing else. The DO adds REQ22 (guid `fbe9afe3-9506-43d2-b89c-9768558a4ca8`, the target both gaps name) and its requirement Case, extending REQ15 and REQ19.

## What the DO does

- Adds `observeProvenance` to the npmjs module and REQ22, with the requirement Case on Linux, Windows and macOS against the loopback registry and the fake npm of CHG18 (REQ12 target selection): a registry document built from the recorded real `sigstore` attestations (recorded as a fixture, as the packuments were), a bound subject, an unbound subject (a different digest), a version with no attestations and an unreadable document.
- Verifies the consumed bundle with a Sigstore verification library as HOSTS' **first runtime dependency** (the licence and maintenance are the CPO's to accept; candidates are the official `sigstore` or `@sigstore/verify`), and a trusted root pinned as a recorded fixture so the Cases run offline. A trusted root ages, so the DO also records how it is refreshed and what HOSTS says when the pinned root is too old for a bundle (UNKNOWN, never `authentic: true`). If the offline path or the dependency cannot be made to work, the DO stops and the PLAN is amended first. HOSTS ships no verification code of its own.
- The requirement Case runs the verifier for real on the recorded bundle (authentic), on the same bundle with the signed payload altered (not authentic), and with the pinned root withheld (UNKNOWN).
- Reads and verifies only: it publishes, stages, approves and changes nothing.

## Standard check

Checked on main: HOSTS already makes HTTP reads of the registry (`viewPackage`) and reads base64 JSON with `Buffer`. HOSTS has no runtime dependency today (Owner, 2026-12-07: HOSTS none). Three ways to authenticate were weighed: (1) delegate to `npm audit signatures`: rejected, it retrieves its own copy of the attestations, so a pass says nothing about the bytes HOSTS read (CPO review of this PLAN); (2) write verification in HOSTS: rejected, it would put cryptography and a trust root in HOSTS; (3) use the maintained Sigstore library on the consumed bundle: chosen here, at the price of one runtime dependency. The Owner decided on 2026-12-10 that HOSTS may take a Sigstore verification library as its first runtime dependency; its licence and maintenance remain for the CPO to accept in the DO.

## Not here

What publisher is acceptable and whether a mismatch is a failure (Confirm's and Engineering's), the trusted-publisher configuration (not public), the staged queue, any WIRE, credential, tag, staging or publication, and the rc.1 content.

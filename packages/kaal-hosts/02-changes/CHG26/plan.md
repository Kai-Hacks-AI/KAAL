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
| [GAP2](gaps/GAP2-provenance-not-verified.md) | Nothing verifies a signature. | The same result also states `authentic`: `true` only when npm's own verification (`npm audit signatures`, run by HOSTS as it runs `npm pack` and `npm stage publish`) reports the attestation verified for that package and version; `false` when npm reports it failed; `null` (and the whole result UNKNOWN) when it cannot be run or its answer cannot be classified. HOSTS ships no Sigstore code, no trust root and no new dependency: the trust roots stay npm's. A publisher statement from an attestation that is not `authentic: true` is returned marked `unverified`. |

Change Cases: [TC94](gaps/GAP1-no-provenance-observation.case.test.ts) and [TC95](gaps/GAP2-provenance-not-verified.case.test.ts), RED today, dying with the Change. The DO adds REQ22 (guid `fbe9afe3-9506-43d2-b89c-9768558a4ca8`, the target both gaps name) and its requirement Case, extending REQ15 and REQ19.

## What the DO does

- Adds `observeProvenance` to the npmjs module and REQ22, with the requirement Case on Linux, Windows and macOS against the loopback registry and the fake npm of CHG18 (REQ12 target selection): a registry document built from the recorded real `sigstore` attestations (recorded as a fixture, as the packuments were), a bound subject, an unbound subject (a different digest), a version with no attestations, an unreadable document, a verification that succeeds, one that fails and one that cannot run. The fake npm's `audit signatures` output is the shape recorded from a real run, which the DO records first from `sigstore@2.3.1` (the PLAN does not guess the wording; where a shape is not recorded the field is `null` and the raw output is kept).
- `npm audit signatures` works on an installed project: HOSTS makes a temporary folder, installs the named version from the given registry with `--ignore-scripts` and nothing else, runs the verification there, removes the folder, and reports npm's raw output. No credential is read or printed; the registry is public.
- Reads and verifies only: it publishes, stages, approves and changes nothing.

## Standard check

Checked on main: HOSTS already runs npm without a shell (`runNode`, `npmEntry`), makes temporary folders (`makeTempDir`, `removeTree`) and reads the package document (`viewPackage`). The DSSE payload is base64 JSON read with `Buffer`; nothing new is needed for it. Writing a Sigstore verifier in HOSTS was considered and rejected: it would add a dependency and a trust root HOSTS would then have to keep current, which is npm's job. If npm's check proves unusable in the DO (for instance it cannot be pointed at a given registry), the DO stops and the PLAN is amended before any other mechanism is chosen.

## Not here

What publisher is acceptable and whether a mismatch is a failure (Confirm's and Engineering's), the trusted-publisher configuration (not public), the staged queue, any WIRE, credential, tag, staging or publication, and the rc.1 content.

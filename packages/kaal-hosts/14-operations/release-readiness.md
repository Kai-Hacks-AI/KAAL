---
id: hosts/RR
---

# kaal-hosts: release readiness

A living record, not a PLAN or a backlog. Readiness is not completeness: deferred requirements do not block a release if the delivered scope is coherent, verified and useful. The shared gates are referenced, not repeated: S (Ship and Confirm, PACKAGES), T (release tag protection with operational tag creation, Engineering), G (CI evidence), and the Owner's publish go. This record states facts and holds; it authorizes nothing.

**Next version:** `0.0.1-rc.2`, as declared in `package.json` (CHG27). It is **not published and not authorized**: publication is on HOLD (Owner and CPO, 2026-12-13) until the release-tag gate is implemented and demonstrated, provenance verification is demonstrated before publication, the evaluation and the independent consumer demonstration are accepted, and the Owner authorizes the exact artifact and the tag.

**Publication status:** `0.0.1-rc.0` (manual first publication by the Owner, 2026-12-08) and `0.0.1-rc.1` (staged through the npmjs staging workflow and approved by the Owner, 2026-12-10) are on npmjs, `next` on rc.1. HOSTS is a library with two commands, `kaal-hosts verify self` (REQ13) and `kaal-hosts verify standard` (REQ20), and no dependency on another KAAL package. Nothing is bundled.

## What rc.2 adds to rc.1 (on main)

- `observeProvenance` (CHG26, REQ22): the provenance a published version states, bound to the artifact digest, with authenticity decided by a verifier the caller injects; no verifier is UNKNOWN. CHG28 adds the `source` (address, commit, run) the statement names.
- The standard Test "machinery only through HOSTS" (CHG24, REQ20): `findMachinery` and `verify standard <folder>...`, target agnostic. PASS holds for its declared detection scope only.
- The removal of the legacy kaal-hosting package from the repository; the version declaration `0.0.1-rc.2` (CHG27).
- Portable path functions (CHG29, REQ10 item 11): `relativePath`, `fileName` and `listFiles`.
- Node's test runner and file functions (CHG30, REQ16 and REQ10 items 12 to 15): `runNodeTests`, which gives a reporter module by path as a `file:` URL, and `readBytes`, `listEntries`, `joinPath`, `parentPath`, `absolutePath` and `writeText`. GUIDES CHG30 BLK1 waits on a published version that carries them.
- Not in rc.2: the Skill reorganisation (CTO design), which is a later release.

## Publication record: 0.0.1-rc.1 (2026-12-10)

- **Authorization:** `02-releases/0/0/1/rc.1/authorization.json` (Engineering, #4662): artifact integrity `sha512-I/Z5rc6/9YkPB7VqAPPBk8KoHShUlpyDRhnPLv5l8FyybdSGz759GYtAyMfuQ2KLJddkZStnCkulxjuHo5cSAw==`, content integrity `sha512-LF+u/nn64J8p1q5Ep8UHXUo/IgxHBPq0MLkAvgtpn1yXswnZR5xrBmmHydY+cnjNwcfX/9JHOfteEBuX2T8TEg==`, dist-tag `next`, source revision `beac57bdf099c7394283f8ed1c9d34d51c7a7923`.
- **Original publication:** staging run 48543845544 of `kaal-publishing.yml`, dispatched from `19cd53095241ddd7c53b1910f60364d56e36383b` on main, then approved on npmjs by the Owner. The registry integrity equals the authorization. The original publication had **no release tag** and did not meet a tag precondition; this record does not claim it did.
- **Evidence assessment (2026-12-13):** the registry tarball equals the staging run's own packed tarball byte for byte; PACKAGES Pick and Pack at `beac57bd` reproduce the same tarball and content integrity; both attestations pass a real Sigstore verification and are bound to the tarball digest; the provenance names the dispatch commit `19cd5309`, a descendant of `beac57bd` that differs in the HOSTS folder only by the authorization file. One environment only; the trusted root is the pinned copy of 2026-12-10.
- **Confirm:** the last Confirm run (48628343733, 2026-12-10) answered FAIL because the provenance could not be compared (the workflow's stopgap never read the attestation). No successful Confirm is recorded since. Whether a corrected path passes is not shown.

### Retrospective tag correction (2026-12-13), apart from the original publication

On 2026-12-13 the Owner authorized the tag `@kaihacksai/kaal-hosts@0.0.1-rc.1` at `beac57bd` as a historical correction. It was created that day from the Owner's local agent (this session's access was refused) and verified read-only: a lightweight tag at exactly `beac57bdf099c7394283f8ed1c9d34d51c7a7923`, covered by the active ruleset "50 - publishing" (no bypass actors; update, deletion and non-fast-forward blocked). It records where the artifact was built from; it does not change the artifact, the registry or the authorization, and it does not make the original publication compliant with today's controls.

## Open for rc.2

- Release-tag gate (Engineering and PACKAGES): publication refused without the expected tag at the source commit, with package identity, version and integrity matching the authorization; and how the provenance relates its dispatch commit to the source commit.
- Provenance verification demonstrated before publication on controlled evidence, and the bootstrap of rc.2 providing machinery for its own verification, without waiving the control.
- Evaluation RH3 (definition on `eval/hosts`, pin empty) and an independent consumer demonstration, each needing the Owner's go to run. The pin candidate named so far, source commit `3d73dda3` (#5141), predates CHG29 and CHG30: an RH3 run at that commit does not evaluate them, so if rc.2 is to carry them the candidate has to be a later commit of main. Which commit, and so what rc.2 carries, is the Owner's choice.
- The Owner names the rc.2 source commit, authorizes the exact artifact and the tag, and then the staging, Owner approval on npmjs and Confirm follow.

## Publication record: 0.0.1-rc.0 (2026-12-08)

Manual first publication by the Owner, from the runbook `rc0-release-runbook-2026-12-08.md`. Confirmed read-only by the HOSTS thread after the publish.

- Source: main `3f788cb7378060e613d9f29c494af63f2e544a67` (the HOSTS promotion, #4010). Tag `@kaihacksai/kaal-hosts@0.0.1-rc.0`, a lightweight tag at that commit (protected by the `50 - publishing` tag ruleset).
- Registry: `npm view` gives version `0.0.1-rc.0`, `dist.integrity` `sha512-6VoFrVnu8gNYd6EB3LZqEMMqq783lCzMGxvaUBgYOjPxkVFzhl+RKaZ8Myaj+BXHRRe0rQ37q8OxxdhChN1Iag==` (equal to the pinned tarball integrity of RH1 and to the built artifact), `dist.shasum` `1a97ecbbaca7768bd97147a613411ff2dcffcdf2`. The tarball downloaded from the registry has the same sha512, and sha256 `da41bdf6b9c88cf9290b9ba6a7a7156e47049fe402fa844eff7ddb335fb9e450`. Registry times: `0.0.0-stage` 18:38:38Z, `0.0.1-rc.0` 18:40:44Z (UTC).
- Clean install from the registry (Linux, Node 24.23.0, npm 10.9.9): `kaal-hosts verify self` PASS (61 passed, 0 failed, 0 did not run), `--abstraction os` PASS (26/0/0), `--abstraction github` PASS (26/0/0).
- Evaluation: RH1 run 261208-01 (no release-blocking finding), ACT `.kaal/changes/hosts/26/12/08/04/act.md`.

### Confirm discrepancies (kept explicit; no registry change made or authorized)

1. **`latest` on the release candidate.** `dist-tags` show `latest` and `next` both on `0.0.1-rc.0`. The runbook asked for `next` only. The Owner said `latest` is fine (2026-12-08). It stays recorded as a discrepancy against the runbook. The publishing workflow of rc.1 and later sets the dist-tag explicitly and checks it after a publish.
2. **An unexplained version `0.0.0-stage`.** The registry lists it (created 18:38:38Z, before the publish, not in `dist-tags`). Its origin is not established: the Owner's stated assumption is that it is transitional on a first publication on npmjs, and that is an assumption, not an observed fact. It stays recorded as an unexplained discrepancy. Observed state: `0.0.0-stage` is listed in the registry, created before the publish, and `latest` and `next` both point at `0.0.1-rc.0`. Cause: unconfirmed. The release assessment (2026-12-09) suggests this is how a first publication on npmjs behaves, but neither HOSTS nor the assessment observed the cause, so it is not recorded as established.
3. **Owner authorization of the exact artifact (recorded 2026-12-09).** The runbook has the Owner record an authorization line for this exact tarball integrity before the tag. None had been recorded when this record was written (2026-12-08), and it was kept as missing evidence. On 2026-12-09 10:48Z, asked about the release assessment ("assess first npmjs release gaps"), the Owner (Kai) answered in the project thread, message `cmsg_01Rm7j7LZSnurdg3KFfnH5czKnc1QYAvRtewxQuakvVERt`: "its authorized". It is relayed here as the Owner's own words about the artifact this record pins: version `0.0.1-rc.0`, `dist.integrity` `sha512-6VoFrVnu8gNYd6EB3LZqEMMqq783lCzMGxvaUBgYOjPxkVFzhl+RKaZ8Myaj+BXHRRe0rQ37q8OxxdhChN1Iag==`. The Owner confirmed (PR review, 2026-12-09) that this authorization covered the exact artifacts of both HOSTS and SHARES. It came after the publication, so it is a confirmation recorded afterwards, not a gate that preceded the tag; the tag and publish themselves were the Owner's own manual acts.
4. No registry change was made or authorized (no tag change, no unpublish, no deprecate).

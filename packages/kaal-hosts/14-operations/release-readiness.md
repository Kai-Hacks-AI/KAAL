---
id: hosts/RR
---

# kaal-hosts: release readiness for 0.0.1-rc.0

A living record, not a PLAN or a backlog. Readiness is not completeness: deferred requirements do not block rc.0 if the delivered scope is coherent, verified and useful. The shared gates are referenced, not repeated: S (Ship and Confirm, PACKAGES), T (release tag protection with operational tag creation, Engineering), G (CI evidence), and Kai's publish go.

**Next version:** `0.0.1-rc.0`, as declared in `package.json`.

**Publication status:** `0.0.1-rc.0` is published on npmjs (manual first publication by the Owner, 2026-12-08), confirmed below. HOSTS is a library with one command, `kaal-hosts verify self` (REQ13), and no dependency on another KAAL package (CHG12, CHG16). Nothing is bundled. It supplies generic GitHub App identity (any declared App, the caller passes the declarations) and the file and path functions other packages call (CHG11).

## Delivered scope (on main)

- REQ1: a Case runtime on Node 24 or later with retained evidence (HOSTS C1).

## In flight

- Delivered in the collector: the GitHub App declaration and check (CHG2), `runCommand` (CHG4), host facts (CHG5, `observeHost`), authentication and tag creation (CHG3), the library surface without commands or SHARES (CHG12), and the ten file and path functions (CHG11, in review).
- This record, README, LICENSE and AGENTS.md (CHG10).
- Three-operating-system evidence (`verify OS` on Linux, Windows and macOS, with Observer reports) is outstanding and mandatory before promotion.
- HOSTS ships no App declaration (CHG13): the Publisher's declaration, logo and rule are with Engineering (CHG18), and a caller passes `declarations`.
- TC3 is GREEN: it judges the generic identity report of an example App, and an unrecorded App id is reported as `null`, not UNKNOWN. The Publisher App id belongs to Engineering (its Case TC36 and CHG18), not to HOSTS.

## Outstanding Changes

- Reusable authentication (minting, grants).
- Release tag creation by the Publisher, the GitHub call. The Publisher is outside the rc.0 critical path of BOOTS (CPO, review of #4040): it is not a blocker for the first governed publication.
- More Publisher GitHub abilities, and the AID and PUSH migration. Reassessed against the minimum rc.0 scope: **deferred**. The Publisher work (CHG2 and CHG3) is not on the rc.0 critical path. Nothing in the first governed publication needs AID or PUSH to move.

## Dependencies

- Engineering: gate T (ruleset with one bypass actor, compared with the Publisher identity report), and CI evidence for the Cases, by Engineering's choice of wiring (need N1).
- Owner: creating and installing the Publisher App and recording its App id (a WIRE, separate go), tracked by Engineering, not HOSTS.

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

# PLAN - CHG37, PACKAGES bundles HOSTS from an identified commit that carries the provenance source

## Intent

The CPO's dependency order (#5226, 2026-12-21) puts this first among the remaining prerequisites for HOSTS rc.2:
1. PACKAGES re-bundles HOSTS;
2. mandatory repository and workflow identity;
3. the publication gate and a controlled demonstration;
4. the Owner's acceptance and release authorization;
5. HOSTS published;
6. GUIDES CHG30.

Engineering CHG43 delivered the provenance verifier, and its ACT names the remaining blocker. PACKAGES bundles a HOSTS built before HOSTS CHG28, so `observeProvenance` reports no `source`. That leaves the relation step of the publishing workflow UNKNOWN by construction.

This Change is only the re-bundle. It is the interim step until CHG36 replaces the bundle with the published HOSTS.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-the-bundled-hosts-predates-its-provenance-source.md) | The bundle is built from `2176ac7a`, before CHG28. The record has no tree and says nothing about release. | Built from `002888f7` (tree `5affad43`), with Pick and Pack. Commit, tree and both integrities are recorded and agree with the lock and the tarball. The tarball holds exactly the content Pick rebuilds from a Git archive of the commit. The declared version is kept, and the record says that bundling it implies no release and no candidate selection. |
| [GAP2](gaps/GAP2-packages-cannot-read-the-provenance-source.md) | Through PACKAGES, `observeProvenance` has no `source`. | Through PACKAGES' installed HOSTS it states the source a bound SLSA provenance names. PACKAGES verifies nothing itself. |

**Change Cases.** Both are RED today and die with the Change.
- [TC93](gaps/GAP1-the-bundled-hosts-predates-its-provenance-source.case.test.ts) reads the record, the lock, the tarball and Git. It runs PACKAGES' own Pick on a Git archive of the source commit. It then binds the **actual vendored tarball** to that rebuilt content, file by file: each file with the integrity Pick lists for it, no file Pick does not list, and the same content integrity. It uses PACKAGES' own `digest` and `contentDigest`, so no packaging logic is repeated. A negative test takes the bundle from before this Change and makes the lock and the recorded tarball integrity match it, keeping the newly declared source and content integrity. The correspondence must reject it (CPO review of #5297).
- [TC94](gaps/GAP2-packages-cannot-read-the-provenance-source.case.test.ts) imports HOSTS from PACKAGES' installed dependencies. It runs `observeProvenance` on HOSTS' fake registry with HOSTS' recorded sigstore@2.3.1 attestations, and checks statically that PACKAGES holds no provenance verification.

No requirement changes. Both gaps target REQ5 (Confirm needs observed identity), and the record is operations documentation. No other Case reads the record, the tarball name or the bundle's digests: I searched the whole repository, and only the record and the lock name them. Cases that install PACKAGES get the new bundle through the lock.

## The source commit

- **The commit.** `002888f78f58e2c7301bee58a43790a67cf98b86` (#5277) is the last commit on `main` that changed `packages/kaal-hosts`. It carries HOSTS CHG28 (`source`), CHG29 and CHG30.
- **The tree.** The tree of `packages/kaal-hosts` there, `5affad432568ec2bffe17c72c76258183fa6e934`, is identical at `main` `678cf9e1`, after Engineering CHG43's WIRE.
- **If HOSTS moves first.** If HOSTS changes on `main` before the DO, the DO does not move along silently. A narrow amendment names the new commit and tree, and TC93's constants follow.

## Version and release (stated limit)

The bundled HOSTS declares `0.0.1-rc.2`, the version HOSTS declares on `main`. npm has `0.0.1-rc.0` (latest) and `0.0.1-rc.1` (next). There is no `0.0.1-rc.2` tag.

The file name, the dependency spec (`0.0.1-rc.2`) and `bundleDependencies` stay as they are. The bundle is identified by its digests, not by its version string, as `hosts-dependency.md` already says.

Re-bundling **does not release `0.0.1-rc.2` and does not select the rc.2 release candidate**. The rc.2 source commit is the Owner's decision with HOSTS (CHG36's Needs), and the HOSTS rc.2 publication HOLD is unchanged. The readiness record of CHG32 keeps `HOSTS from npmjs` as not met.

## What the DO does

1. Pick HOSTS from a Git archive of the source commit with PACKAGES' own Pick, then Pack it. While this was planned, Pick gave the content integrity `sha512-EpHtlpd3t4ngbiymbeaBjohKYKZ/gdunEWHiQg3nemYZTNhx9BusEJjKL9BsnnGVbekdZXHE+7TQz1kGbpbtxA==`. The same Pick on `2176ac7a` reproduces today's recorded `sha512-hU1P…`, so the method is shown.
2. Replace `vendor/kaihacksai-kaal-hosts-0.0.1-rc.2.tgz` with the packed tarball, force-added as before, and refresh the lock entry so that its `integrity` is the new tarball's.
3. Rewrite `14-operations/hosts-dependency.md` with:
   - the source commit and HOSTS tree;
   - the tarball and content integrities;
   - how to rebuild and compare;
   - the release sentence above;
   - what replaces the bundle (CHG36).
4. Change nothing else. Pick, Pack, Ship, Confirm, `publisher.ts`, the SHARES bundle and the version of PACKAGES are untouched. **PACKAGES gains no provenance logic:** authenticity is Engineering's verifier, given by the caller (CHG30 amendment 2, Engineering CHG43).

**Evidence at the DO.**
- TC93 and TC94 are GREEN.
- Every PACKAGES Case that installs or reads the bundle shows the same results as before the DO, with PACKAGES installed (`npm ci` in `packages/kaal-packages`).
- Engineering CHG43's TC779 and CHG62's Cases are unchanged.
- One mutation per Case file is caught:
  - the old tarball back, with the lock and the recorded tarball integrity made to match it (the correspondence test, and TC93's own negative test);
  - a record naming another commit;
  - a lock integrity that is not the tarball's.
- Pack was found reproducible while this was planned: two builds from the source commit gave the same tarball integrity, `sha512-FM6Y…`. The binding still compares content rather than relying on that.

## Does not break current plans

- **CHG36** (registry dependencies) still replaces the bundle once HOSTS publishes its declared version. Its GAP2 current state ("HOSTS `0.0.1-rc.2` is vendored and bundled") stays true.
- **Engineering's publishing workflow** imports HOSTS from `packages/kaal-packages`. After this Change its relation step can read P from the provenance, so the relation can come out PASS or FAIL instead of UNKNOWN by construction. That is the purpose; it needs no WIRE.
- **The mandatory identity check** (the next prerequisite) is a separate Change. It will compare with the publisher and source this HOSTS reports.

## Needs

None. HOSTS CHG28 is on `main`, and the source commit is identified.

## Scope

PLAN only. No DO before review. No Pick or Pack outside the DO. No tag, candidate, staging or publication, and no WIRE, ruleset or permission change. No version change of PACKAGES or HOSTS. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged.

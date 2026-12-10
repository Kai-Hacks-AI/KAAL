---
id: CHG27
guid: 156bce83-db12-4d5f-8703-9ea05dc00491
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Test Cases this PLAN declares as debt.
debt:
  - guid: 2f5cce26-2fe7-42c5-84a9-ef8c0d129943
    kind: planned
    reason: GAP1 - the package declares 0.0.1-rc.1, which is frozen by its tag, not the rc.2 that carries CHG26; RED until the CHG27 DO
---

# PLAN - HOSTS declares 0.0.1-rc.2 at the commit that is the rc.2 content

## Why

Kai (2026-12-10): a tagged release is frozen, and npmjs freezes it even more, so no change can deliver into rc.1. Main now carries `observeProvenance` (CHG26) and still declares `0.0.1-rc.1`. PACKAGES (CHG30) needs HOSTS content that includes provenance observation, bundled as one artifact pinned by digest. That content can only be a new version: `0.0.1-rc.2`.

HOSTS declares the version of its own package, as a manifest always does, and decides no release. Which revision is authorized, the tag, the dist-tag, the authorization file, staging and publication are Engineering's and the Owner's. **The DO of this Change waits for the stamp to reach this thread in the Owner's own words**, as for CHG25; this PLAN stamps, tags, stages and publishes nothing.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-version-is-rc1.md) | `package.json` and `package-lock.json` declare `0.0.1-rc.1`, the content that is tagged and frozen. | Both declare `0.0.1-rc.2`, and nothing else in the package says a version that disagrees. |

Change Test Case: [TC97](gaps/GAP1-version-is-rc1.case.test.ts), RED today, dies with the Change. The target is REQ21 (guid `0ea8b099-915b-4181-9624-490b6db4294a`), whose last sentence the DO updates to name `0.0.1-rc.2` (the rule, one SemVer version in both files, is unchanged and TC93 keeps proving it).

## What the DO does

- Changes `version` to `0.0.1-rc.2` in `package.json` and in the two places of `package-lock.json` that record it, and updates the last sentence of REQ21. No source, no requirement Test Case, no README changes.
- **Retires the CHG25 Change Test Case.** TC92 (CHG25, `02-changes/CHG25/gaps/`) asserts `0.0.1-rc.1`, which a later version supersedes by design. CHG25 is delivered and its target REQ21 is proven by TC93, so the DO removes the TC92 file and its gap's `case` pointer is not needed; the CHG25 PLAN and GAP1 stay as history.
- States the **rc.2 content commit**: the commit on main this DO's squash merge creates. Engineering and PACKAGES are told its SHA once it is on main. A later commit that touches `packages/kaal-hosts` is not rc.2 unless the authorization names it.
- Proof at that commit: `npm ci && npm run build`, `kaal-hosts verify self` and the package's Test Cases pass on Linux, Windows and macOS in CI; the rc.0 and rc.1 fixtures and the recorded real packuments stay as they are.

## Standard check

Checked on main: the version appears only in `package.json` and `package-lock.json` (lines 3 and 9); the other version mentions are history or recorded real registry data and must not change. Nothing computes the version, so no mechanism is added. TC92 is the only Test Case that hard-codes `rc.1`.

## Not here

The authorization, the tag, any dist-tag, staging, publication, the WIRE, the trusted-publisher setup, the `02-releases/.../rc.2` records (Engineering and RELEASES), and the rc.2 Skill (CHG24 and the Skill design). Content other than provenance observation is not added to rc.2 here.

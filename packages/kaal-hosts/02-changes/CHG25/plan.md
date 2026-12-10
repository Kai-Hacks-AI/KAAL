---
id: CHG25
guid: 30058b0e-38ec-4d9e-a044-4e5d639fc44e
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 33c74bfc-23cf-4301-acca-e5a0f716fbaa
    kind: planned
    reason: GAP1 - the package declares 0.0.1-rc.0, not the rc.1 it is prepared for; RED until the CHG25 DO
---

# PLAN - HOSTS declares 0.0.1-rc.1 at the commit that is the rc.1 content

## Why

Engineering (peer thread, 2026-12-10) needs main to carry HOSTS `0.0.1-rc.1` so that the staging workflow `kaal-publishing.yml` can pack the package at an authorized source revision, and needs HOSTS to say which commit is the rc.1 content. The relayed decision is the Owner's of 12-10 (prepare HOSTS rc.1 for staging through that workflow). **The DO of this Change waits for that decision to reach this thread in the Owner's own words**; this PLAN does not itself stamp, tag, stage or publish anything.

HOSTS decides no release: it declares the version of its own package, as the manifest of a package always does. Which revision is authorized, the tag, the dist-tag and the authorization file are Engineering's and the Owner's.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-version-is-rc0.md) | `package.json` and `package-lock.json` declare `0.0.1-rc.0`, the version published on 2026-12-08. | Both declare `0.0.1-rc.1`, and nothing else in the package says a version that disagrees. |

Change Case: [TC92](gaps/GAP1-version-is-rc0.case.test.ts), RED today, dies with the Change. The target is a requirement the DO adds (guid `0ea8b099-915b-4181-9624-490b6db4294a`, the next free REQ number): the package declares one SemVer version, the same in the manifest and the lockfile.

## What the DO does

- Changes `version` to `0.0.1-rc.1` in `package.json` and in the two places of `package-lock.json` that record it, and adds the requirement and its Case. Nothing else changes: no source, no Case, no README.
- States the **rc.1 content commit**: the commit on main that this DO's squash merge creates. Engineering is told its SHA once it is on main. A later commit that touches `packages/kaal-hosts` is not rc.1 unless Engineering's authorization names it; HOSTS makes no such claim.
- Proof at that commit: `npm ci && npm run build`, `kaal-hosts verify self` (all four runs) and the package's Cases pass on Linux, Windows and macOS in CI, and the `0.0.1-rc.0` fixtures and the recorded real packuments stay as they are (they describe the published rc.0).

## Standard check

Checked on main: the version appears only in `package.json` and `package-lock.json` (lines 3 and 9); the other `0.0.1-rc.0` mentions are history (CHG9 PLAN, readiness record) or recorded real registry data, which must not change. Nothing computes the version, so there is no mechanism to add.

## Not here

The authorization, the tag, any dist-tag, staging, publication, the WIRE, trusted-publisher setup, the `02-releases/.../rc.1` records (Engineering and RELEASES), and HOSTS rc.2 (CHG24 and the Skill). HOSTS rc.1 content is not reopened.

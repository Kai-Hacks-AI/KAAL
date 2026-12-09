---
id: CHG2
guid: 8237f39f-bcc7-4dc3-b77c-67f3414d91a8
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: c249c0e3-089c-49a9-bb02-1c819371e4ad
    kind: planned
    reason: GAP1 - kaal-releases has no release in the nested 02-releases place and declares no test:releases; RED until the CHG2 DO
---

# PLAN CHG2 - releases have a place, a Case next to them, and a workflow that reports them all

## Why

A package's releases are kept in different shapes in each package (`14-operations/release-readiness.md`, release PLANs, prose), and nothing reports them across packages. The smallest step that helps KAAL now is a convention for where a release lives, a script each package declares to run its release Cases, and one workflow that reports every package's releases. Delivery history stays out of the solution folders (`10-intent` to `15-defects` state intended truth), so releases get their own place.

## The convention

```
packages/kaal-releases/
├── package.json                      declares the script test:releases
└── 02-releases/0/0/1/                major / minor / patch, one folder per SemVer part
    └── rc.0/                         a prerelease is a subfolder; a stable release's files sit in the patch folder
        ├── release.md                id: 0.0.1-rc.0 (the SemVer, equal to the folder path), guid, version, contents
        └── release.test.ts           the Case next to the release it verifies
```

- A release is `release.md` in markdown with YAML frontmatter, `id` for people and `guid` for machines, like every other element. Its `id` is the SemVer and equals its folder path. Build metadata (`+sha`) never becomes a folder.
- The Cases of a release sit next to it, as every Case sits next to its target.
- A package declares `test:releases`, as HOSTS already does; it runs the Cases under its `02-releases`.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-release-place-and-script.md) | kaal-releases keeps no release of its own in the convention and declares no `test:releases`. | `02-releases/0/0/1/rc.0/release.md` with its Case, `test:releases` in `package.json`, and the convention as REQ2 (guid `8d754c9f-f459-481b-bf0a-c15ea8f53c5d`, the target the gap names). The Case runs the existing `composition` command on the release (REQ1). |

## What the DO does

- Adds REQ2 stating the convention, kaal-releases' own first release (`0.0.1-rc.0`), the Case next to it, and the `test:releases` script. Nothing else in `13-source`.
- The change Case of the gap (TC3) is RED until then and dies with the Change.

## Needs on Engineering (workflow; the WIRE needs the Owner's own go)

Each package has its own workflow named after it. The minimal one follows GUIDES and HOSTS, and reuses the HOSTS planned-releases check, which Engineering would extract into one shared place:

```
.github/workflows/kaal-releases.yml        name: KAAL releases
└── on: pull_request, merge_group
    ├── job "verify kaal-releases"         only when kaal-releases changes: build, run its own Cases
    └── job "planned releases"             every PR: for each package, test:releases over its 02-releases
                                           reports RED (planned), GREEN (met) or UNKNOWN per release;
                                           a package without the script reads UNKNOWN; a report, not a gate
```

It does not Ship, publish or tag; that stays with KAAL publishing, by hand, on the Owner's go. Engineering also lists `verify kaal-releases` in `dedicated-verification.json`.

## Needs on other packages (stated, not placed)

Each package declares `test:releases` and moves its release records into the convention when it next touches its release, with no sweep. HOSTS rc.1 is the first candidate. The in-flight PLANs Engineering CHG30 (#4555), PACKAGES CHG28 (#4557) and GUIDES CHG11 (#4556) name `14-operations/releases/<version>/`; they would switch to the nested `02-releases` path. Renumbering `02-changes` to `03-changes` is a later need for PACKAGES and CHANGES.

## Not here (later Changes, once the workflow shows what is missing)

A `release` command, the authorization record (and its format, JSON or markdown), the Change to Release pointer by guid, the lifecycle states (planned, authorized, shipped, confirmed), and any WIRE, tag, publication or registry action. No DO until this PLAN is on main.

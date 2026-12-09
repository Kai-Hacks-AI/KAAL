---
id: CHG2
guid: 8237f39f-bcc7-4dc3-b77c-67f3414d91a8
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: c249c0e3-089c-49a9-bb02-1c819371e4ad
    kind: planned
    reason: GAP1 - a Change cannot point at a Release and the Release's Changes are not derived; RED until the CHG2 DO
  - guid: c5685870-8325-4fb9-8bcc-66674faeec88
    kind: planned
    reason: GAP2 - a Release has no authorization record that names the exact artifact and source revision; RED until the CHG2 DO
---

# PLAN CHG2 - a Release is a place in the package, Changes point at it, and its authorization is a committed record

## Why

CHG1 made a Release a declared composition. It still has no home and no history. The Changes that deliver it are known only from prose, and the Owner's go before a first publication has no committed form that says exactly which artifact it covers. Delivery history must not go into the solution folders (`10-intent` to `15-defects` state intended truth, with no change talk), and `14-operations` is where the package is run, not where its releases are kept. A Release is package management, like a Change.

## The lifecycle this starts

RELEASES owns the release lifecycle of a version: **planned, authorized, shipped, confirmed**. The state is carried by the files in the release folder. This PLAN delivers only the first two, piloted on HOSTS rc.1:

- **planned:** `release.md` exists in its place, its Changes point at it, and the declaration is consistent.
- **authorized:** `authorization.md` names the exact artifact and source revision, committed before anything leaves.

`kaal-releases release <package-dir> <version>` says where a version stands (`planned`, `authorized`, or UNKNOWN when there is no `release.md`) in the SHARES result. Shipped and confirmed (their receipts, recorded in the same folder) are the next small Changes; PACKAGES stays the mechanism for Pick, Pack, Ship and Confirm and no ownership moves.

## The idea

```
packages/kaal-hosts/
├── 00-strategy
├── 01-backlog
├── 02-releases/0/0/1/            major / minor / patch, one folder per SemVer part
│   ├── release.md                the stable 0.0.1 (its files sit directly in the patch folder)
│   ├── rc.0/                     a prerelease is a subfolder
│   └── rc.1/
│       ├── release.md            id: 0.0.1-rc.1, guid, version, distTag, firstPublication, contents
│       └── authorization.md      the Owner's go, committed before Ship
└── 02-changes/CHG21/
    └── plan.md                   frontmatter: release: <guid of the Release>
```

- **The Change points at the Release by guid**, as a Case points at its target (`verifies: [guid]`): `release: <release guid>`, exactly one, because a Change delivers into a single Release and a Release has many Changes. A guid, not the version string, so renaming or re-cutting a version never silently re-points a Change. A Change not yet scheduled omits `release`, which `release` ignores. The Release never lists its Changes: `kaal-releases release` derives the list by scanning for Changes whose pointer equals its guid. Moving a Change to a later Release is a one-line edit in that Change.
- **Nested SemVer folders**, one per part, like the ACTs in `.kaal/changes/26/12/07/01/`: lineage is visible (the rc's sit beside the stable release they lead to), paths sort correctly (flat `0.0.10` sorts before `0.0.2`), and `0/0/1/rc.*` is a glob. Build metadata (`+sha`) never becomes a folder; SemVer says it defines no release.
- **`release.md` frontmatter:** `id` is the SemVer itself (for people, equal to the folder path), `guid` (for machines), `version` (the CHG1 declaration, equal to `id`), `distTag`, `firstPublication` and `contents`. `release` reads the declaration and derives what the Release contains; the declaration is consistent when every pointer resolves, `id` equals the folder path and guids are unique, and an inconsistent one reads FAIL by the common SHARES contract. That is a statement about the declaration, not a judgement of the delivery.
- **The same format as every other element**: `release.md` and `authorization.md` are markdown with YAML frontmatter, `id` for people and `guid` for machines. No JSON.
- **`authorization.md`** names the exact artifact (`name@version`, which must be one of the Release's `contents`, with its integrity) and the `sourceRevision` it was packed from, who authorized and when. It is the Owner's go, committed before PACKAGES' Ship, so an authorization for one artifact cannot be read as a go for another. RELEASES only declares and records it; Ship reads it, RELEASES never ships.
- **Records of Ship and Confirm** (receipt, confirmation) belong in the same folder once PACKAGES produces them; their format is PACKAGES' to state and is not decided here.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-change-points-at-release.md) | A Release is a loose `release.md` anywhere; its Changes are only in prose. | A Release lives in `02-releases/<major>/<minor>/<patch>/[<prerelease>/]`; a Change names it with `release: <release guid>`; `kaal-releases release <package-dir> <version>` derives the Changes that point at it and fails on a pointer that resolves to no Release, an `id` that differs from the folder path, or a duplicate guid. (REQ2) |
| [GAP2](gaps/GAP2-authorization-record.md) | The Owner's go lives in chat and in a readiness note. | `authorization.md` names the artifact and the source revision; `release` reports it, reads UNKNOWN when it is absent, and FAIL when it names an artifact the Release does not declare. (REQ3) |

## What the DO does

- Adds `release <package-dir> <version>` to `kaal-releases`, on the SHARES result, exit codes and help (PASS 0, FAIL 1, UNKNOWN 2, ERROR 3; a missing `release.md` or `authorization.md` is UNKNOWN; the name `release` follows the package name and is proposed, not yet confirmed by the Owner; never PASS). The derived Changes, the authorization and the problems are in `detail`.
- Adds REQ2 (guid `8d754c9f-f459-481b-bf0a-c15ea8f53c5d`) and REQ3 (guid `87754e82-f3e8-42d5-a852-c1a1527a7e31`), the targets the gaps name, and their permanent Cases through the public command only. `composition` (REQ1) keeps working on a Release folder unchanged.
- The Cases of the gaps below run the command on fixture packages; they are the change Cases and die with the Change.

## What RELEASES does not do

RELEASES declares a Release and derives what it contains. It does not change (CHANGES), plan (PLANS), ship or confirm (PACKAGES: Pick, Pack, Ship, Confirm), and it passes no judgement on the delivery.

- **Closure.** Whether a Change is closed is CHANGES' knowledge. `release` lists the pointing Changes and does not assess them; whether a Release may go to Ship is the consumer's composition of the CHANGES closure, the PLANS readiness and the RELEASES record. (Open for the Owner: or should `release` read the closure marker itself?)
- Pick, Pack, Ship and Confirm (PACKAGES), tags and registry access (HOSTS), and the order of Releases (PRIORITISES).

## Needs from others (stated, not placed here)

Under the needs rule the owners place these; this PLAN writes nothing into their folders.

- **HOSTS** (pilot, rc.1): `02-releases/0/0/1/rc.1/release.md` and a `release: <its guid>` pointer in each of CHG18 to CHG21.
- **PACKAGES, CHANGES, GUIDES**: the layout reference names `02-releases`, and the Changes folder moves from `02-changes` to `03-changes`. Until then the two sit side by side as `02-releases` and `02-changes`; `release` finds Changes by the `*-changes` folder name, so the renumbering is not a dependency of this PLAN.
- **Engineering CHG30 (#4555), PACKAGES CHG28 (#4557), GUIDES CHG11 (#4556)** name `14-operations/releases/<version>/` for the authorization and later records. They would switch to the nested `02-releases` path; changing them is for those PLANs' threads and not part of this one.

## Standards followed

Package layout (`02-releases` nested by SemVer, intent, requirements, this Change with gaps); frontmatter `id` + `guid` and the Change to Release pointer by guid; Cases verify own-package targets only and sit beside their gap; the SHARES result contract; the Cases are observed by Engineering's existing `KAAL tests` check, no new workflow. The DO adds REQ2 and REQ3 and the intent sentence for the lifecycle.

## Workflow need on Engineering: "KAAL releases"

Each package has its own workflow named after it. The minimal one follows GUIDES (one job), not HOSTS (nine), because RELEASES has one command, one dependency (SHARES, vendored) and no OS matrix. Engineering owns it and the WIRE needs the Owner's own go; this PLAN states the need and writes no workflow.

| | KAAL hosts | KAAL guides | KAAL releases (proposed) |
|---|---|---|---|
| Workflow name | `KAAL hosts` | `KAAL guides` | `KAAL releases` |
| Triggers | pull request, merge queue | pull request | pull request, merge queue (as HOSTS: the queue runs it too) |
| Select step | job `identify hosts change` | first step of the job, steps skip if untouched | first step of the job: does the diff touch `kaal-releases` (the shared `affected-packages.mjs`); if not, the later steps skip and the check still reports |
| Jobs / checks | identify, prepare, verify, planned changes, planned releases, 3 OS, GitHub (fake) | `verify kaal-guides` | **`verify kaal-releases`** (one check) |
| Steps | Pick and Pack once, then verify on source | install, Pick/Pack SHARES, observe, run Cases, upload report | install locked deps, build with the declared `kaalBuild`, run `kaal-tests verify packages/kaal-releases` (requirement Cases and the open Change's Cases), upload the observer report |

- The check name on a PR is `KAAL releases / verify kaal-releases`. Engineering lists it in `engineering/.kaal/ci/dedicated-verification.json` so the generic `KAAL tests` gate names it and does not judge it twice.
- The planned RED Cases of this Change (TC3, TC4) are declared as debt in this PLAN; how the check reports them follows the debt engine and is not changed here.
- Later, when shipped and confirmed arrive, a release step can join the manual `KAAL publishing` workflow (dispatch only); not part of this Change.

## Not here

The Skill, scope negotiation, packaging, any promotion, WIRE, tag, publication or registry action (each needs Kai's go). No DO until this PLAN is on main.

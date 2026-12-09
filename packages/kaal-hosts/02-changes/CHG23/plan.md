---
id: CHG23
guid: 24c13da7-1ee2-4f21-9951-defc7ebf3ef2
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 0f44c278-6509-4a6f-aa26-17e3e3b7335f
    kind: planned
    reason: GAP1 - HOSTS does not report the publicly observable identities and the stub flag of a published version; RED until the CHG23 DO
  - guid: d74d0768-7fbb-466e-9328-6856a18db601
    kind: planned
    reason: GAP2 - HOSTS does not return a structured result (stage id, name, version, tag, integrity, raw output) from a stage publish; RED until the CHG23 DO
---

# PLAN - HOSTS reports what npmjs shows publicly and what a stage publish returns (rc.1)

## Why

Owner direction (Kai, 2026-12-09, valid for all 0.0.1-rc.1): HOSTS and SHARES rc.1 go through the npmjs staging workflow, with no Owner credential and no persistent token in the loop. Confirm must establish that the published artifact and the observed identities agree with the authorized release, wherever those identities are publicly observable; the presence of `trustedPublisher` and `approver` alone is not enough. Successful staging establishes that npmjs accepted the OIDC identity for that operation; it does not establish the whole trusted-publisher configuration. The staging receipt must be preserved on its own, not only after Confirm passes.

**What this replaces.** The first version of this PLAN (an authenticated `npm stage list` and `npm trust list`) is withdrawn: it needs an Owner credential, which the Owner rules out, and the queue and the configuration are not public (`/-/stage*` and `/-/package/<name>/trust` answer 401 without credentials; recorded in project memory, `npmjs-staging-oidc-facts`). HOSTS therefore reads only what is public, and returns what the stage command itself says.

HOSTS stays generic: the caller passes a package name, a registry, a file and a tag; HOSTS returns what npmjs and npm state, with no release meaning. It decides no version, tag, dist-tag or what "agrees" means; the caller compares the observation with its own declaration.

## What npmjs shows (observed 2026-12-09, recorded in project memory)

- Public, in the package document: versions, dist-tags, times, `stub: true` on the placeholder `0.0.0-stage`, and, once a version is approved, `_npmUser` (the GitHub Actions identity) with `trustedPublisher` (`id`, `oidcConfigId`) and `approver`; the published `dist.integrity`; and attestations where the version has them.
- Not public: the staged queue and the trusted-publisher configuration. A staged version is not in the package document until approved.
- `npm stage publish` prints the stage id on success (`staged with id <uuid>`); its integrity line is masked in CI logs, so the caller needs the integrity computed from the file itself. npm swallows the cause of an OIDC exchange refusal, so a refusal carries only npm's raw output.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-public-identities.md) | `viewPackage` reports versions, integrity, shasum, tarball, time and dist-tags, nothing else the package document states. | `viewPackage` also reports, per version and exactly as the document states them: `stub`, the `_npmUser` name, `trustedPublisher` (`id`, `oidcConfigId`), `approver`, and whether attestations are present. A field the document does not state is `null` (not stated), never `false` and never an inferred "not configured". |
| [GAP2](gaps/GAP2-structured-stage-result.md) | `stagePublish` returns exit code, stdout and stderr only; a caller parses npm's text. | `stagePublish` returns a structured result on success and on refusal: the stage id npm printed (`null` when none was printed), the package name and version read from the tarball's own `package.json`, the tag, the sha512 integrity HOSTS computed from the file (`fileIntegrity`, a name the CPO may change), the npm version, the exit code and the raw stdout and stderr. A success with no stage id HOSTS can read is UNKNOWN, never a guess. |

## What the DO does

- Adds REQ19 (guid `4f4c72da-be4b-4477-bf09-05b92060956c`, the target both gaps name) and its requirement Case, and extends the npmjs module (CHG18) accordingly. REQ19 states the new fields and result shape and says it extends REQ15; where REQ15 describes the older `stagePublish` result, the DO updates REQ15 and TC80 in the same PR (a narrow change, listed here so the CPO sees it).
- Requirement Case on Linux, Windows and macOS, against the loopback registry and the fake npm of CHG18 (`fixtures-npmjs`): each new field is passed through as the document states it, a document without them gives `null`, never `false`; a successful stage returns the stage id, name, version, tag and the integrity HOSTS hashed itself (compared with an independent hash in the Case); a refusal returns the raw output and a `null` stage id and is FAIL; a success whose output carries no recognisable id is UNKNOWN with the raw output kept; an unreadable tarball is UNKNOWN; no credential appears in any result.
- Reads only, apart from `stagePublish`, which still runs only `npm stage publish` and nothing that approves, publishes or changes trust. No credential is read, passed on a command line or printed.
- The stage id regular expression and the shape of the refusal output are settled by the recorded real output from the khai-cvi staging run (project memory), not by guess; where a shape is not recorded the field is `null` and the raw output is kept.

## Standard check

Checked on main: HOSTS already reads the package document in `viewPackage` and runs npm in `stagePublish` with recorded fakes (`fixtures-npmjs`, TC80). This extends both with no new mechanism and no new export. KHAI's `publish-khai-cvi.yml` is the precedent for the staging flow itself; it has no preflight, so nothing there to follow for the reads.

## Not here

Any authenticated npm read (staged list, trust list), Owner credentials or tokens, approving, rejecting, publishing or changing trust, any WIRE, the preservation of the staging receipt (a workflow and Confirm matter, outside HOSTS), what counts as agreement (the caller's), release rules, and the Engineering preflight and publishing workflow (their own PLANs). Nothing here authorizes a registry change.

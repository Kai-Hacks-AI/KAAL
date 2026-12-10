---
id: CHG9
guid: e43fb46c-eddf-4b3c-95b5-0a7cf70d8510
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 2a095bcc-c3c2-4584-821b-a93e9df25bc3
    kind: planned
    reason: GAP1 - a release is still identified by its SemVer and path; RED until the CHG9 DO
  - guid: 98bbd5b2-733a-47be-840c-d708e1ed86c6
    kind: planned
    reason: GAP2 - the command has no `next`; RED until the CHG9 DO
---

# PLAN CHG9 - a release is an object with its own id, and `next` names the legal next versions

## Why

Owner rulings (12-10): a release is an object with `id: REL<n>`, `kind: release` and a guid in its frontmatter, because file locations might change; identity never comes from the path. The version is then a field of the record, and the legal next versions are derived from the records that exist: if records exist, a script names the possible next versions; if none exist, the agent asks the Owner. This is the smallest first step towards naming next and closed releases. It is deliberately without the closure check, `list`, the `03-changes` move and anything about Changes.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-release-identity.md) | REQ2 says a release's `id` is its SemVer and equals its folder path. The rc.0 record has `id: 0.0.1-rc.0`. | REQ2 amended (guid `8d754c9f-f459-481b-bf0a-c15ea8f53c5d`, named by the gap): a release record carries `id: REL<n>` (n is a counting number, unique within the package), `kind: release`, `guid` and `version`; the path is a conventional location and never the identity. |
| [GAP2](gaps/GAP2-next-versions.md) | The command answers `composition` and `route` only. | REQ9 (states what `next` answers; guid `1ab50406-e1da-4a8f-bb9b-5e049dd41fdf`, named by the gap): `kaal-releases next --root <package>` names the legal next versions from the `version` fields of the release records. |

## What the DO does

- Amends REQ2 and its permanent Case TC5 (a correction on touch: the id is `REL<n>`, not the SemVer, and not tied to the path; the SemVer path convention stays as the conventional location; `guid`, `kind`, `version` required; ids unique; no build metadata folder).
- Updates the existing rc.0 record to `id: REL1` and `kind: release`; its `guid` and `version` stay as they are. Its Case keeps verifying the same release.
- Makes `composition` and its REQ1 Case read the release by its `version`, not by `id` (they already read `version`; the DO confirms nothing relies on `id` equal to the SemVer).
- Adds `next` to the command, in the Skill's scripts:
  - It reads files only: no Git, no registry, no tag. Identity and version come from the records, never from paths.
  - After the highest prerelease `X.Y.Z-id.N` it names `X.Y.Z-id.(N+1)` and `X.Y.Z`. After the highest stable `X.Y.Z` it names `X.Y.(Z+1)-rc.0`, `X.(Y+1).0-rc.0` and `(X+1).0.0-rc.0`.
  - It follows the SHARES result `kaal-shares/result@1`: the candidates are in `detail`; PASS (0) when it names candidates. With no release record, or a record without a readable `version`, it answers UNKNOWN (2) naming that the Owner is asked, and never guesses a first version. A missing `--root` is ERROR (3).
- Adds REQ9 and its permanent Case, and documents `next` in the Skill and README. No new dependency.

## Needs (stated, not placed)

None. It reads the package's own records only.

## Not here

- The CHG5 planned-RED question (still open with the Owner), the Change `release:` pointer and delivery status.
- `list [kind]` (the list standard, which lists objects, here `list release`): `next` is a derivation of version candidates, not an owned kind, and is its own verb. Listing releases is a later step.
- The closure check, closed releases, and the move to `03-changes`: they wait until Change pointers exist and a tag list is passed in.
- No WIRE, ruleset, tag or publication, and no version stamp: `next` only names candidates. The Owner chooses, and each capability declares its own package version; PACKAGES does not stamp another capability's version.

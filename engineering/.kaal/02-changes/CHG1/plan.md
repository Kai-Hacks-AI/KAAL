---
id: CHG1
guid: c899c627-e2dc-499b-82ac-4c2aab897564
---

# PLAN - Engineering protects its release tags

## Why

PACKAGES asks for one thing from a consumer that ships: every shipped version has a protected release tag `@kaihacksai/<name>@<version>` (PACKAGES Ship/Confirm BLK1, From: the consumer's tag protection). Engineering is that consumer, and it owns its rulesets. Today none protects a release tag: the live tag rulesets `40 - publishing` (update only) and `old publishing` (creation, update, deletion, non_fast_forward) both match only `refs/tags/trial-*@*`, so a tag `@kaihacksai/kaal-tests@0.0.1-rc.0` can be created by anyone with write access and moved or deleted afterwards. The policy already names the pattern: `engineering/.kaal/config/publishing.json`, `github.releaseTagPattern` = `refs/tags/@kaihacksai/kaal-*@*`. This PLAN does not revive the legacy release C254 and C255 path (Kai, 12-04): the old rulesets are to be retired and one publishing standard set.

## The move

Current truth: [GAP1](gaps/GAP1-release-tags-unprotected.md). Intended truth, in DO only: Engineering's publishing ruleset source beside the policy it derives from, `engineering/.kaal/config/rulesets/publishing.json`, with the pattern taken from `releaseTagPattern` and written nowhere else.

A GitHub bypass applies to the whole ruleset that grants it. An actor that may create a release tag must not also be able to move or delete it. So the one publishing standard is delivered as two rulesets on the same pattern:

| Ruleset | Rules | Bypass |
| --- | --- | --- |
| publishing: immutability | `update`, `deletion`, `non_fast_forward` | none, for anyone |
| publishing: creation | `creation` | the one authorized actor, `always` |

Both `target: tag`, enforcement `active`. `trial-*@*` is not part of the standard: the old rulesets are retired, not carried over.

## Case

[TC1](gaps/GAP1-release-tags-unprotected.test.ts) verifies GAP1 and is the Case PACKAGES reads through an Observer report (`kaal-tests observe 6f2aac57-fd4b-4520-9ec5-35e8e6c36b5e`, report `kaal-tests/observer@1`). It reads facts only: an export of the repository's tag rulesets (`KAAL_RULESETS_EXPORT`, the JSON of `GET /repos/{owner}/{repo}/rulesets/{id}` for each, an array) and the policy pattern. It changes nothing and reaches nothing. It judges a sample tag derived from the pattern:

- GREEN: active rulesets cover the sample tag; `creation` is enforced by a ruleset with exactly one bypass actor; `update`, `deletion` and `non_fast_forward` are each enforced, and every ruleset carrying any of them has an empty bypass list.
- RED: the export is complete and a part of the above is missing. Today's live export is RED (neither ruleset matches the sample tag).
- UNKNOWN (skipped, never RED): no export, an unreadable or malformed one, or no policy pattern. An `evaluate` ruleset does not count as enforcing.

TC1 does not prove enforcement. That is the controlled trial on a disposable tag: the authorized actor creates it; a writer without bypass cannot; moving and deleting are refused for both. It is a separate step, after the upload, and its record is evidence, not a Case.

## Status: BLOCKED

- **The authorized actor** has no identity yet (Kai decides: the Publisher App, or the repository admin role). The creation ruleset needs it. TC1 only requires exactly one.
- **The upload is a WIRE** and needs Kai's own go. DO writes the source; Kai uploads it by hand, then the old rulesets are disabled, rechecked and deleted.

## Out of scope

Creating any tag, publishing to npmjs, changing any live ruleset, branch rulesets, the legacy C254 and C255 path, and where the PACKAGES Ship step runs. Ids follow Core's assignment at DO.

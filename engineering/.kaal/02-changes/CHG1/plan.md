---
id: CHG1
guid: c899c627-e2dc-499b-82ac-4c2aab897564
---

# PLAN - Engineering protects its release tags

## Why

PACKAGES asks for one thing from a consumer that ships: every shipped version has a protected release tag `@kaihacksai/<name>@<version>` (PACKAGES Ship/Confirm BLK1, From: the consumer's tag protection). Engineering is that consumer, and it owns its rulesets. Today none protects a release tag: the live tag rulesets `40 - publishing` (update only) and `old publishing` (creation, update, deletion, non_fast_forward) both match only `refs/tags/trial-*@*`, so a tag `@kaihacksai/kaal-tests@0.0.1-rc.0` can be created by anyone with write access and moved or deleted afterwards. The policy already names the pattern: `engineering/.kaal/config/publishing.json`, `github.releaseTagPattern` = `refs/tags/@kaihacksai/kaal-*@*`. This PLAN does not revive the legacy release C254 and C255 path (Kai, 12-04): the old rulesets are to be retired and one publishing standard set.

## The move

Current truth: [GAP1](gaps/GAP1-release-tags-unprotected.md) (creation is not restricted) and [GAP2](gaps/GAP2-release-tags-movable.md) (a release tag can be moved or deleted). Intended truth, in DO only: Engineering's publishing ruleset source beside the policy it derives from, `engineering/.kaal/config/rulesets/publishing.json`, with the pattern taken from `releaseTagPattern` and written nowhere else.

A GitHub bypass applies to the whole ruleset that grants it. An actor that may create a release tag must not also be able to move or delete it. So the one publishing standard is delivered as two rulesets on the same pattern:

| Ruleset | Rules | Bypass |
| --- | --- | --- |
| publishing: immutability | `update`, `deletion`, `non_fast_forward` | none, for anyone |
| publishing: creation | `creation` | the authorized Publisher, `always`, and no other actor |

Both `target: tag`, enforcement `active`. `trial-*@*` is not part of the standard: the old rulesets are retired, not carried over.

## The authorized actor (Owner, 12-05)

The Publisher App is the authorized actor for release tag creation. Publisher is an Actor, not a capability. HOSTS owns the common GitHub App abstraction and the Publisher, and every GitHub operation goes through it; further Publisher responsibilities and the migration of AID and PUSH are separate Changes. Engineering names no solution: [BLK1](blocks/BLK1-authorized-publisher-identity.md) is the need for the Publisher's identity, From HOSTS. Once HOSTS supplies it, Engineering records it in its own policy as `github.publisher` (`actorType`, `actorId`) next to `releaseTagPattern`, in DO. WIRE needs the Owner's separate authorization after DO.

## Immutability goes first and alone

The immutability rulesets (GAP2, TC8) may be delivered by a DO and uploaded by a WIRE independently of the Publisher identity (BLK1) and of the creation ruleset (GAP1, TC1). The manual rc.0 release tag then lands on an already immutable namespace. The WIRE stays the Owner's own go, one ruleset at a time.

## Case

[TC1](gaps/GAP1-release-tags-unprotected.test.ts) verifies GAP1 (creation only), [TC8](gaps/GAP2-release-tags-movable.case.test.ts) verifies GAP2 (immutability only) and [TC2](blocks/BLK1-authorized-publisher-identity.test.ts) verifies BLK1 (reads HOSTS's Case T3, `25d17dd1-4185-4634-94f6-06be29a4a415`, only through the Observer's report; UNKNOWN until the Publisher's App id is recorded). TC1 and TC8 are the Cases PACKAGES reads through an Observer report (`kaal-tests verify <guid>`, `observe` as the alias, report `kaal-tests/observer@1`): TC1 `6f2aac57-fd4b-4520-9ec5-35e8e6c36b5e`, TC8 `e23d07a0-94f4-4c91-87ab-a164231e3a0f`. They are separate on purpose: rc.0 is published manually, with the release tag created by hand at the exact source commit, so PACKAGES needs the tag's immutability established alone (TC8) before any Publisher exists. TC8 reads only the export, the pattern and the packages' own `name@version`, never the Publisher. It checks the namespace, not one sample tag: tags derived from the pattern several ways and the exact release tag of every package in the repository (for example `refs/tags/@kaihacksai/kaal-boots@0.0.1-rc.0`) must each be covered by all three rules with no bypass. TC1 reads facts only: an export of the repository's tag rulesets (`KAAL_RULESETS_EXPORT`, the JSON of `GET /repos/{owner}/{repo}/rulesets/{id}` for each, an array), the policy pattern and the policy's authorized Publisher identity. It changes nothing and reaches nothing. It judges a sample tag derived from the pattern:

- GREEN (TC1): active rulesets cover the sample tag and `creation` is enforced by a ruleset whose one bypass actor is the policy's authorized Publisher (same type and id, mode `always`), and no creation ruleset lets any other actor bypass.
- GREEN (TC8): for each of `update`, `deletion` and `non_fast_forward` an active ruleset covers the policy pattern itself (an include that is `~ALL`, the pattern or a glob subsuming it) with no exclusion and no bypass actor, and also the sample tags and every package's release tag are covered, and `update`, `deletion` and `non_fast_forward` are each enforced, with every ruleset carrying any of them having an empty bypass list.
- RED: the export (and for TC1 the identity) is known and a part of the Case's own GREEN is missing (a wrong or extra bypass actor, a missing rule or ruleset). Today's live rulesets cover no release tag, so TC8 is RED against them.
- UNKNOWN (skipped, never RED): no export, an unreadable or malformed one, no policy pattern, or no authorized Publisher identity in the policy. TC8 never needs the identity. Until HOSTS supplies it (BLK1) TC1 is UNKNOWN, even against today's live rulesets. An `evaluate` ruleset does not count as enforcing.

TC1 does not prove enforcement. That is the controlled trial on a disposable tag: the authorized actor creates it; a writer without bypass cannot; moving and deleting are refused for both. It is a separate step, after the upload, and its record is evidence, not a Case.

## Status: BLOCKED

- **BLK1**: HOSTS supplies the authorized Publisher identity. Engineering records it in DO.
- **The upload is a WIRE** and needs Kai's own go. DO writes the source; Kai uploads it by hand, then the old rulesets are disabled, rechecked and deleted.

## Out of scope

Creating any tag, publishing to npmjs, changing any live ruleset, branch rulesets, the legacy C254 and C255 path, and where the PACKAGES Ship step runs. Ids follow Core's assignment at DO.
